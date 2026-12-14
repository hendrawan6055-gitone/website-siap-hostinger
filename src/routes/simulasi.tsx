import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { CostSummary, defaultPriceInput, PriceFields } from "@/components/slo/PriceFields";

export const Route = createFileRoute("/simulasi")({
  head: () => ({
    meta: [
      { title: "Simulasi Biaya SLO TM & PLTD — SLO Online" },
      { name: "description", content: "Hitung estimasi biaya SLO, NIDI, IUPTLS/Wajib Lapor, dan transportasi untuk instalasi TM dan PLTD Anda." },
      { property: "og:title", content: "Simulasi Biaya SLO — SLO Online" },
      { property: "og:description", content: "Hitung biaya SLO TM dan PLTD secara instan." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Simulasi,
});

function Simulasi() {
  const [value, setValue] = useState(defaultPriceInput);
  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <h1 className="text-3xl font-extrabold text-primary-deep">Simulasi Biaya SLO</h1>
      <p className="mt-2 text-muted-foreground">Isi data instalasi untuk melihat perkiraan biaya. Harga final dihitung ulang saat pengajuan.</p>
      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="rounded-2xl border border-border bg-card p-6"><PriceFields value={value} onChange={setValue} /></div>
        <div className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <CostSummary value={value} />
          <Button asChild className="w-full bg-accent text-accent-foreground hover:bg-accent/90"><Link to="/ajukan">Lanjut Ajukan SLO</Link></Button>
        </div>
      </div>
    </div>
  );
}
