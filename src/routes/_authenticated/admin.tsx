import { createFileRoute, redirect } from "@tanstack/react-router";
import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { allApplicationsQuery, openPrivateFile, type Application } from "@/lib/application-queries";
import { adminUpdateApplication } from "@/lib/applications.functions";
import { formatRupiah, PAYMENT_LABEL, SERVICE_LABEL, STAGES } from "@/lib/pricing";
import { AffiliateManager } from "@/components/slo/AffiliateManager";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({ meta: [{ title: "Admin — SLO Online" }, { name: "robots", content: "noindex" }] }),
  validateSearch: z.object({ status: z.string().default("semua").catch("semua") }),
  loaderDeps: ({ search }) => ({ status: search.status }),
  beforeLoad: async () => {
    const { data: u } = await supabase.auth.getUser();
    const { data } = await supabase.rpc("has_role", { _user_id: u.user?.id ?? "", _role: "admin" });
    if (!data) throw redirect({ to: "/dashboard" });
  },
  loader: ({ context, deps }) => context.queryClient.ensureQueryData(allApplicationsQuery(deps.status)),
  component: Admin,
  errorComponent: () => <p className="p-10 text-center">Gagal memuat data.</p>,
  notFoundComponent: () => <p className="p-10 text-center">Tidak ditemukan.</p>,
});

const FILTERS = ["semua", "menunggu_verifikasi", "belum_bayar", "lunas", "ditolak"];

function Admin() {
  const { status } = Route.useSearch();
  const navigate = Route.useNavigate();
  const { data } = useSuspenseQuery(allApplicationsQuery(status));
  const [selected, setSelected] = useState<Application | null>(null);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <h1 className="text-3xl font-extrabold text-primary-deep">Dasbor Admin</h1>
      <div className="mt-6 flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <Button key={f} size="sm" variant={f === status ? "default" : "outline"} onClick={() => navigate({ to: ".", search: { status: f } })}>
            {f === "semua" ? "Semua" : PAYMENT_LABEL[f]}
          </Button>
        ))}
      </div>
      <div className="mt-6 overflow-x-auto rounded-xl border border-border bg-card">
        <table className="w-full text-sm">
          <thead className="bg-muted text-left">
            <tr><th className="p-3">Kode</th><th className="p-3">Pemohon</th><th className="p-3">Jenis</th><th className="p-3">Lokasi</th><th className="p-3">Total</th><th className="p-3">Bayar</th><th className="p-3">Tahap</th><th className="p-3">Jadwal</th></tr>
          </thead>
          <tbody>
            {data.map((a) => (
              <tr key={a.id} className="cursor-pointer border-t border-border hover:bg-secondary/50" onClick={() => setSelected(a)}>
                <td className="p-3 font-medium">{a.code}</td>
                <td className="p-3">{a.owner_name}</td>
                <td className="p-3">{a.installation_type} · {SERVICE_LABEL[a.service_type]}</td>
                <td className="p-3">{a.city}</td>
                <td className="p-3">{formatRupiah(Number(a.total))}</td>
                <td className="p-3"><Badge variant={a.payment_status === "lunas" ? "default" : "secondary"}>{PAYMENT_LABEL[a.payment_status]}</Badge></td>
                <td className="p-3">{a.stage === 0 ? "—" : STAGES[a.stage - 1]}</td>
                <td className="p-3">{a.inspection_date ?? "—"}</td>
              </tr>
            ))}
            {data.length === 0 && <tr><td colSpan={8} className="p-8 text-center text-muted-foreground">Tidak ada permohonan.</td></tr>}
          </tbody>
        </table>
      </div>
      {selected && <AdminDialog app={selected} onClose={() => setSelected(null)} />}
      <AffiliateManager />
    </div>
  );
}

function AdminDialog({ app, onClose }: { app: Application; onClose: () => void }) {
  const qc = useQueryClient();
  const update = useServerFn(adminUpdateApplication);
  const [stage, setStage] = useState(String(app.stage));
  const [note, setNote] = useState(app.admin_note ?? "");
  const [uploading, setUploading] = useState(false);
  const mutation = useMutation({
    mutationFn: update,
    onSuccess: async () => {
      toast.success("Tersimpan.");
      await qc.invalidateQueries({ queryKey: ["applications"] });
      onClose();
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Gagal."),
  });

  async function uploadCert(file: File) {
    setUploading(true);
    const path = `${app.user_id}/${app.id}.pdf`;
    const { error } = await supabase.storage.from("certificates").upload(path, file, { upsert: true, contentType: "application/pdf" });
    setUploading(false);
    if (error) { toast.error("Unggah sertifikat gagal (PDF maks. 10 MB)."); return; }
    mutation.mutate({ data: { id: app.id, certificatePath: path } });
  }

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader><DialogTitle>{app.code} · {app.owner_name}</DialogTitle></DialogHeader>
        <div className="space-y-4 text-sm">
          <p>SLO {app.installation_type} · {SERVICE_LABEL[app.service_type]} · {app.address}, {app.village}, {app.district}, {app.city}, {app.province}</p>
          <p>Unit: {app.units.map((u) => `${u.capacity} × ${u.qty}`).join(", ")} · NIDI: {app.has_nidi ? "ada" : "tidak"} {app.npwp ? `· NPWP ${app.npwp}` : ""}</p>
          <p className="font-semibold">Total {formatRupiah(Number(app.total))} · {PAYMENT_LABEL[app.payment_status]}</p>
          {app.old_register_no && <p>No. Register SLO lama: {app.old_register_no}</p>}
          {app.nidi_number && <p>Nomor NIDI: {app.nidi_number}</p>}
          {app.discount_code && <p>Diskon afiliasi {app.discount_code}: {app.discount_percent}% · {formatRupiah(Number(app.discount_amount))}</p>}
          <div className="flex flex-wrap gap-2">
            {app.payment_proof_path && (
              <Button size="sm" variant="outline" onClick={() => openPrivateFile("payment-proofs", app.payment_proof_path!).catch((e) => toast.error(e.message))}>Lihat bukti bayar</Button>
            )}
            <Button size="sm" onClick={() => mutation.mutate({ data: { id: app.id, paymentStatus: "lunas", stage: Math.max(app.stage, 1) } })}>Verifikasi lunas</Button>
            <Button size="sm" variant="destructive" onClick={() => mutation.mutate({ data: { id: app.id, paymentStatus: "ditolak" } })}>Tolak bukti</Button>
          </div>
          <div className="grid gap-3 sm:grid-cols-[200px_minmax(0,1fr)]">
            <Select value={stage} onValueChange={setStage}>
              <SelectTrigger aria-label="Tahap"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="0">Belum diproses</SelectItem>
                {STAGES.map((s, i) => <SelectItem key={s} value={String(i + 1)}>{i + 1}. {s}</SelectItem>)}
              </SelectContent>
            </Select>
            <Textarea placeholder="Catatan untuk pemohon" value={note} onChange={(e) => setNote(e.target.value)} />
          </div>
          <Button onClick={() => mutation.mutate({ data: { id: app.id, stage: Number(stage), adminNote: note } })} disabled={mutation.isPending}>Simpan tahap & catatan</Button>
          <div className="rounded-lg border border-dashed border-border p-4">
            <p className="font-semibold">Sertifikat PDF</p>
            {app.certificate_path && <p className="text-xs text-muted-foreground">Sudah diunggah — unggah lagi untuk mengganti.</p>}
            <input className="mt-2" type="file" accept="application/pdf" aria-label="Unggah sertifikat" disabled={uploading} onChange={(e) => { const f = e.target.files?.[0]; if (f) void uploadCert(f); }} />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
