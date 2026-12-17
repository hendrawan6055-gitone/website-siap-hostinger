import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { toast } from "sonner";
import { CalendarCheck, Download, Printer, Upload } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { StageTracker } from "@/components/slo/StageTracker";
import { LogoMark } from "@/components/slo/Logo";
import { supabase } from "@/integrations/supabase/client";
import { applicationQuery, openPrivateFile } from "@/lib/application-queries";
import { chooseInspectionDate, getBookedCounts, submitPaymentProof } from "@/lib/applications.functions";
import { DAILY_INSPECTION_QUOTA, formatRupiah, PAYMENT_LABEL, SERVICE_LABEL, unitLabel, type InstallationType } from "@/lib/pricing";
import { inspectionWindow } from "@/lib/application-rules";

export const Route = createFileRoute("/_authenticated/permohonan/$id")({
  head: () => ({ meta: [{ title: "Detail Permohonan — SLO Online" }, { name: "robots", content: "noindex" }] }),
  loader: async ({ context, params }) => {
    const app = await context.queryClient.ensureQueryData(applicationQuery(params.id));
    if (!app) throw notFound();
  },
  component: Detail,
  errorComponent: () => <p className="p-10 text-center">Gagal memuat permohonan.</p>,
  notFoundComponent: () => (
    <div className="p-10 text-center">Permohonan tidak ditemukan. <Link to="/dashboard" className="text-primary underline">Kembali ke dasbor</Link></div>
  ),
});

const ymd = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const fmtDate = (s: string) => new Date(`${s}T00:00:00`).toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

function Detail() {
  const { id } = Route.useParams();
  const { data } = useSuspenseQuery(applicationQuery(id));
  const qc = useQueryClient();
  const submitProof = useServerFn(submitPaymentProof);
  const chooseDate = useServerFn(chooseInspectionDate);
  const fetchBooked = useServerFn(getBookedCounts);
  const [uploading, setUploading] = useState(false);
  const [picked, setPicked] = useState<Date | undefined>();

  const bookingWindow = inspectionWindow();
  const minDate = new Date(`${bookingWindow.min}T00:00:00`);
  const maxDate = new Date(`${bookingWindow.max}T00:00:00`);

  const booked = useQuery({
    queryKey: ["booked", ymd(minDate)],
    queryFn: () => fetchBooked({ data: { from: ymd(minDate), to: ymd(maxDate) } }),
    enabled: data?.payment_status === "lunas",
  });

  const dateMutation = useMutation({
    mutationFn: chooseDate,
    onSuccess: async () => {
      toast.success("Jadwal inspeksi tersimpan.");
      await qc.invalidateQueries({ queryKey: ["applications"] });
      await qc.invalidateQueries({ queryKey: ["booked"] });
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Gagal menyimpan jadwal."),
  });

  if (!data) return null;
  const app = data;
  const full = new Set((booked.data ?? []).filter((b) => b.booked >= DAILY_INSPECTION_QUOTA).map((b) => b.date));

  async function upload(file: File) {
    setUploading(true);
    try {
      const { data: u } = await supabase.auth.getUser();
      const ext = file.name.split(".").pop() ?? "jpg";
      const path = `${u.user?.id}/${app.id}-${Date.now()}.${ext}`;
      const { error } = await supabase.storage.from("payment-proofs").upload(path, file);
      if (error) throw new Error("Unggah gagal. Maksimal 5 MB (JPG, PNG, WEBP, PDF).");
      await submitProof({ data: { id: app.id, path } });
      await qc.invalidateQueries({ queryKey: ["applications"] });
      toast.success("Bukti pembayaran terkirim. Menunggu verifikasi.");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Unggah gagal.");
    } finally {
      setUploading(false);
    }
  }

  const u = unitLabel(app.installation_type as InstallationType);

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-12">
      <div className="no-print">
        <Link to="/dashboard" className="text-sm text-primary">← Dasbor</Link>
        <div className="mt-2 grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-muted-foreground">{app.code}</p>
            <h1 className="text-2xl font-extrabold text-primary-deep">SLO {app.installation_type} · {SERVICE_LABEL[app.service_type]}</h1>
            <p className="text-muted-foreground">{app.owner_name}</p>
          </div>
          <Badge variant={app.payment_status === "lunas" ? "default" : "secondary"}>{PAYMENT_LABEL[app.payment_status]}</Badge>
        </div>
      </div>

      <section className="no-print rounded-2xl border border-border bg-card p-6">
        <h2 className="mb-4 font-bold">Status proses</h2>
        <StageTracker stage={app.stage} />
        {app.admin_note && <p className="mt-4 rounded-lg bg-secondary p-3 text-sm"><b>Catatan petugas:</b> {app.admin_note}</p>}
        {app.certificate_path && (
          <Button className="mt-4" onClick={() => openPrivateFile("certificates", app.certificate_path!).catch((e) => toast.error(e.message))}>
            <Download className="mr-1 h-4 w-4" /> Unduh Sertifikat PDF
          </Button>
        )}
      </section>

      <div className="no-print grid gap-6 md:grid-cols-2">
        <section className="rounded-2xl border border-border bg-card p-6">
          <h2 className="font-bold">Rincian biaya</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {app.cost_breakdown.map((l, i) => (
              <li key={i} className="grid grid-cols-[minmax(0,1fr)_auto] gap-3"><span className="text-muted-foreground">{l.label}</span><span>{l.amount === 0 ? "Gratis" : formatRupiah(l.amount)}</span></li>
            ))}
          </ul>
          <p className="mt-3 flex justify-between border-t border-border pt-3 font-bold"><span>Total</span><span className="text-primary">{formatRupiah(Number(app.total))}</span></p>
        </section>

        <section className="rounded-2xl border border-border bg-card p-6">
          <h2 className="font-bold">Pembayaran</h2>
          {app.payment_status === "lunas" ? (
            <p className="mt-3 text-sm text-success">Pembayaran telah diverifikasi. Silakan pilih jadwal inspeksi.</p>
          ) : (
            <>
              <p className="mt-3 text-sm text-muted-foreground">Transfer sebesar <b className="text-foreground">{formatRupiah(Number(app.total))}</b> ke:</p>
              <div className="mt-2 rounded-lg bg-secondary p-3 text-sm">
                <p className="font-semibold">Bank BCA · 7331156055</p>
                <p>a.n. PT. Nalendra Handal Solusindo</p>
                <p className="text-xs text-muted-foreground">Berita transfer: {app.code}</p>
              </div>
              {app.payment_status === "menunggu_verifikasi" && <p className="mt-3 text-sm">Bukti sudah dikirim, menunggu verifikasi petugas. Anda dapat mengirim ulang bila perlu.</p>}
              {app.payment_status === "ditolak" && <p className="mt-3 text-sm text-destructive">Bukti sebelumnya ditolak. Silakan unggah ulang.</p>}
              <label className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">
                <Upload className="h-4 w-4" /> {uploading ? "Mengunggah…" : "Unggah bukti transfer"}
                <input type="file" accept="image/*,application/pdf" className="hidden" disabled={uploading} onChange={(e) => { const f = e.target.files?.[0]; if (f) void upload(f); e.target.value = ""; }} />
              </label>
            </>
          )}
        </section>
      </div>

      {app.payment_status === "lunas" && (
        <section className="no-print rounded-2xl border border-border bg-card p-6">
          <h2 className="flex items-center gap-2 font-bold"><CalendarCheck className="h-5 w-5 text-primary" /> Jadwal inspeksi</h2>
          {app.inspection_date && <p className="mt-2 text-sm">Terjadwal: <b>{fmtDate(app.inspection_date)}</b></p>}
          {app.stage < 2 && (
            <div className="mt-4 grid gap-6 md:grid-cols-[auto_minmax(0,1fr)]">
              <Calendar
                mode="single"
                selected={picked}
                onSelect={setPicked}
                disabled={(d) => d < minDate || d > maxDate || d.getDay() === 0 || d.getDay() === 6 || full.has(ymd(d))}
                className="rounded-lg border border-border"
              />
              <div className="space-y-3 text-sm">
                <p className="text-muted-foreground">Pilih hari kerja minimal 3 hari dari sekarang. Tanggal yang penuh tidak dapat dipilih (kuota {DAILY_INSPECTION_QUOTA} inspeksi per hari).</p>
                {picked && <p>Dipilih: <b>{fmtDate(ymd(picked))}</b></p>}
                <Button disabled={!picked || dateMutation.isPending || booked.isPending || booked.isError} onClick={() => picked && dateMutation.mutate({ data: { id: app.id, date: ymd(picked) } })}>
                  {app.inspection_date ? "Ubah jadwal" : "Simpan jadwal"}
                </Button>
                {booked.isError && <p className="text-destructive">Kuota belum dapat dimuat. Coba muat ulang halaman.</p>}
              </div>
            </div>
          )}
          {app.inspection_date && (
            <Button variant="outline" className="mt-4" onClick={() => window.print()}><Printer className="mr-1 h-4 w-4" /> Cetak tiket inspeksi</Button>
          )}
        </section>
      )}

      {app.inspection_date && (
        <div className="hidden print:block">
          <div className="rounded-xl border-2 border-primary p-8">
            <div className="flex items-center gap-3"><LogoMark className="h-12 w-12" /><div><p className="text-xl font-extrabold">Tiket Inspeksi SLO</p><p className="text-sm">PT. Nalendra Handal Solusindo</p></div></div>
            <table className="mt-6 w-full text-sm">
              <tbody>
                {[
                  ["No. Permohonan", app.code],
                  ["Atas nama", app.owner_name],
                  ["Jenis", `SLO ${app.installation_type} · ${SERVICE_LABEL[app.service_type]}`],
                  ["Unit", app.units.map((x) => `${x.capacity.toLocaleString("id-ID")} ${u} × ${x.qty}`).join(", ")],
                  ["Alamat", `${app.address}, ${app.village}, ${app.district}, ${app.city}, ${app.province}`],
                  ["Tanggal inspeksi", fmtDate(app.inspection_date)],
                ].map(([k, v]) => (
                  <tr key={k} className="border-b border-border"><td className="py-2 pr-4 font-semibold">{k}</td><td className="py-2">{v}</td></tr>
                ))}
              </tbody>
            </table>
            <p className="mt-6 text-xs">Harap tunjukkan tiket ini kepada petugas inspeksi dan pastikan instalasi dapat diakses pada tanggal tersebut.</p>
          </div>
        </div>
      )}

      <section className="no-print rounded-2xl border border-border bg-card p-6 text-sm">
        <h2 className="font-bold">Data instalasi</h2>
        <dl className="mt-3 grid gap-x-6 gap-y-2 sm:grid-cols-2">
          <div><dt className="text-muted-foreground">Unit</dt><dd>{app.units.map((x) => `${x.capacity.toLocaleString("id-ID")} ${u} × ${x.qty}`).join(", ")}</dd></div>
          <div><dt className="text-muted-foreground">NIDI</dt><dd>{app.has_nidi ? (app.nidi_number ?? "Sudah ada") : "Diurus"}</dd></div>
          {app.discount_code && <div><dt className="text-muted-foreground">Kode diskon afiliasi</dt><dd>{app.discount_code} · {app.discount_percent}%</dd></div>}
          {app.installation_type === "PLTD" && <div><dt className="text-muted-foreground">IUPTLS / Wajib Lapor</dt><dd>{app.has_iuptls ? "Sudah ada" : "Diurus"}</dd></div>}
          {app.old_register_no && <div><dt className="text-muted-foreground">No. Register lama</dt><dd>{app.old_register_no}</dd></div>}
          <div className="sm:col-span-2"><dt className="text-muted-foreground">Alamat</dt><dd>{app.address}, {app.village}, {app.district}, {app.city}, {app.province}</dd></div>
          {app.latitude != null && app.longitude != null && (
            <div><dt className="text-muted-foreground">Koordinat</dt><dd><a className="text-primary underline" target="_blank" rel="noreferrer" href={`https://www.google.com/maps?q=${app.latitude},${app.longitude}`}>{app.latitude.toFixed(5)}, {app.longitude.toFixed(5)}</a></dd></div>
          )}
        </dl>
      </section>
    </div>
  );
}
