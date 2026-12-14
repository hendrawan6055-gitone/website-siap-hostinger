import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { lazy, Suspense, useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { CostSummary, defaultPriceInput, PriceFields } from "@/components/slo/PriceFields";
import { createApplication } from "@/lib/applications.functions";

const MapPicker = lazy(() => import("@/components/slo/MapPicker"));

export const Route = createFileRoute("/_authenticated/ajukan")({
  head: () => ({ meta: [{ title: "Ajukan SLO — SLO Online" }, { name: "robots", content: "noindex" }] }),
  component: Ajukan,
});

function Ajukan() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const create = useServerFn(createApplication);
  const [price, setPrice] = useState(defaultPriceInput);
  const [form, setForm] = useState({ ownerName: "", oldRegisterNo: "", district: "", village: "", address: "", npwp: "" });
  const [point, setPoint] = useState<{ lat: number; lng: number } | null>(null);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const mutation = useMutation({
    mutationFn: create,
    onSuccess: async (r) => {
      await qc.invalidateQueries({ queryKey: ["applications"] });
      toast.success("Permohonan tersimpan. Lanjutkan ke pembayaran.");
      navigate({ to: "/permohonan/$id", params: { id: r.id } });
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Gagal menyimpan."),
  });

  const field = (k: keyof typeof form) => ({
    value: form[k],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm({ ...form, [k]: e.target.value }),
  });

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!point) { toast.error("Tandai titik lokasi instalasi di peta."); return; }
    mutation.mutate({
      data: {
        ...price,
        ownerName: form.ownerName,
        ...(form.oldRegisterNo ? { oldRegisterNo: form.oldRegisterNo } : {}),
        ...(form.npwp ? { npwp: form.npwp } : {}),
        district: form.district,
        village: form.village,
        address: form.address,
        latitude: point.lat,
        longitude: point.lng,
      },
    });
  }

  return (
    <form onSubmit={submit} className="mx-auto max-w-6xl px-4 py-12">
      <h1 className="text-3xl font-extrabold text-primary-deep">Permohonan SLO</h1>
      <p className="mt-2 text-muted-foreground">Satu permohonan untuk satu lokasi. Untuk lokasi lain, buat permohonan baru.</p>
      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="space-y-6">
          <section className="space-y-4 rounded-2xl border border-border bg-card p-6">
            <h2 className="font-bold">1. Data pemohon</h2>
            <div className="space-y-2"><Label htmlFor="owner">Atas nama (perusahaan / perorangan)</Label><Input id="owner" required minLength={2} {...field("ownerName")} /></div>
            <div className="space-y-2"><Label htmlFor="npwp">NPWP (opsional, untuk faktur pajak)</Label><Input id="npwp" {...field("npwp")} /></div>
          </section>
          <section className="space-y-4 rounded-2xl border border-border bg-card p-6">
            <h2 className="font-bold">2. Data instalasi & unit</h2>
            <PriceFields value={price} onChange={setPrice} />
            {price.serviceType !== "baru" && (
              <div className="space-y-2"><Label htmlFor="oldreg">No. Register SLO lama</Label><Input id="oldreg" required {...field("oldRegisterNo")} /></div>
            )}
          </section>
          <section className="space-y-4 rounded-2xl border border-border bg-card p-6">
            <h2 className="font-bold">3. Alamat instalasi</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2"><Label htmlFor="kec">Kecamatan</Label><Input id="kec" required {...field("district")} /></div>
              <div className="space-y-2"><Label htmlFor="kel">Kelurahan / Desa</Label><Input id="kel" required {...field("village")} /></div>
            </div>
            <div className="space-y-2"><Label htmlFor="addr">Alamat lengkap</Label><Textarea id="addr" required minLength={5} {...field("address")} /></div>
            <div className="space-y-2">
              <Label>Titik lokasi (klik pada peta)</Label>
              {mounted ? <Suspense fallback={<div className="h-72 rounded-lg bg-muted" />}><MapPicker value={point} onChange={setPoint} /></Suspense> : <div className="h-72 rounded-lg bg-muted" />}
              <p className="text-xs text-muted-foreground">{point ? `Koordinat: ${point.lat.toFixed(6)}, ${point.lng.toFixed(6)}` : "Belum ditandai."}</p>
            </div>
          </section>
        </div>
        <div className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <CostSummary value={price} />
          <Button type="submit" className="w-full bg-accent text-accent-foreground hover:bg-accent/90" disabled={mutation.isPending}>
            {mutation.isPending ? "Menyimpan…" : "Kirim permohonan"}
          </Button>
        </div>
      </div>
    </form>
  );
}
