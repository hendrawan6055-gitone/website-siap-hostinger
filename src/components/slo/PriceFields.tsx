import { Plus, Trash2 } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { checkAffiliateCode } from "@/lib/affiliates.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { applyDiscount, calculatePrice, capacityBands, capacityBandKey, formatRupiah, PROVINCES, TRANSPORT, unitLabel, IUPTLS_THRESHOLD_KW, type PriceInput } from "@/lib/pricing";

export const defaultPriceInput: PriceInput = {
  installationType: "TM",
  serviceType: "baru",
  units: [{ capacity: 0, qty: 1 }],
  hasNidi: true,
  hasIuptls: true,
  province: "DKI Jakarta",
  city: "Jakarta Selatan",
  oldRegisterNo: "",
  nidiNumber: "",
  discountCode: "",
};

function YesNo({ id, value, onChange }: { id: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <RadioGroup value={value ? "ada" : "tidak"} onValueChange={(v) => onChange(v === "ada")} className="flex gap-6">
      <label className="flex items-center gap-2 text-sm"><RadioGroupItem value="ada" id={`${id}-ada`} /> Sudah ada</label>
      <label className="flex items-center gap-2 text-sm"><RadioGroupItem value="tidak" id={`${id}-tidak`} /> Belum ada</label>
    </RadioGroup>
  );
}

export function PriceFields({ value, onChange }: { value: PriceInput; onChange: (v: PriceInput) => void }) {
  const set = (patch: Partial<PriceInput>) => onChange({ ...value, ...patch });
  const u = unitLabel(value.installationType);
  const cities = Object.keys(TRANSPORT[value.province] ?? {});

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label>Jenis instalasi</Label>
          <Select
            value={value.installationType}
            onValueChange={(v) => set({ installationType: v as PriceInput["installationType"], serviceType: "baru", units: [{ capacity: 0, qty: 1 }] })}
          >
            <SelectTrigger aria-label="Jenis instalasi"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="TM">SLO TM (Tegangan Menengah)</SelectItem>
              <SelectItem value="PLTD">SLO PLTD (Pembangkit Diesel)</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>Jenis permohonan</Label>
          <Select value={value.serviceType} onValueChange={(v) => set({ serviceType: v as PriceInput["serviceType"] })}>
            <SelectTrigger aria-label="Jenis permohonan"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="baru">SLO Baru</SelectItem>
              <SelectItem value="perpanjangan">Perpanjangan</SelectItem>
              {value.installationType === "TM" && <SelectItem value="perubahan_daya">Perubahan Daya Terpasang</SelectItem>}
            </SelectContent>
          </Select>
        </div>
      </div>

      {value.serviceType !== "baru" && <div className="space-y-2"><Label htmlFor="oldreg">No. Register SLO lama</Label><Input id="oldreg" required maxLength={100} value={value.oldRegisterNo ?? ""} onChange={(e) => set({ oldRegisterNo: e.target.value })} /><p className="text-xs text-muted-foreground">Wajib untuk perpanjangan dan perubahan daya.</p></div>}

      <div className="space-y-3">
        <Label>Unit & kapasitas ({u} per unit)</Label>
        {value.units.map((unit, i) => (
          <div key={i} className="grid grid-cols-[minmax(0,1fr)_6rem_auto] items-center gap-2">
            <Select value={capacityBandKey(value.installationType, unit.capacity)} onValueChange={(key) => {
              const band = capacityBands(value.installationType).find((b) => b.key === key);
              if (band) set({ units: value.units.map((x, j) => j === i ? { ...x, capacity: band.capacity } : x) });
            }}>
              <SelectTrigger aria-label={`Kapasitas unit ${i + 1}`} className="w-full min-w-0"><SelectValue placeholder="Pilih kelompok kapasitas" /></SelectTrigger>
              <SelectContent>{capacityBands(value.installationType).map((b) => <SelectItem key={b.key} value={b.key}>{b.label} · {formatRupiah(value.serviceType === "perpanjangan" ? b.perpanjangan : b.baru)}</SelectItem>)}</SelectContent>
            </Select>
            <Input
              type="number"
              min={1}
              aria-label={`Jumlah unit ${i + 1}`}
              value={unit.qty}
              onChange={(e) => set({ units: value.units.map((x, j) => (j === i ? { ...x, qty: Math.max(1, Math.floor(Number(e.target.value))) } : x)) })}
            />
            <Button type="button" variant="ghost" size="icon" aria-label="Hapus unit" disabled={value.units.length === 1} onClick={() => set({ units: value.units.filter((_, j) => j !== i) })}>
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        ))}
        <p className="text-xs text-muted-foreground">Kolom kiri: kapasitas per unit ({u}). Kolom kanan: jumlah unit dengan kapasitas tersebut.</p>
        {value.units.map((unit, i) => unit.capacity > 0 && <div key={i} className="space-y-2"><Label htmlFor={`actual-${i}`}>Kapasitas aktual unit {i + 1} ({u})</Label><Input id={`actual-${i}`} type="number" required min={0.001} step="any" value={unit.capacity} onChange={(e) => set({ units: value.units.map((x, j) => j === i ? { ...x, capacity: Number(e.target.value) } : x) })} /><p className="text-xs text-muted-foreground">Isi daya aktual instalasi. Kelompok tarif mengikuti daya ini; PLTD memakai total kW untuk izin.</p></div>)}
        <Button type="button" variant="outline" size="sm" onClick={() => set({ units: [...value.units, { capacity: 0, qty: 1 }] })}>
          <Plus className="mr-1 h-4 w-4" /> Tambah unit
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label>NIDI (Nomor Identifikasi Instalasi)</Label>
          <YesNo id="nidi" value={value.hasNidi} onChange={(v) => set({ hasNidi: v })} />
          {value.hasNidi && <div className="space-y-2"><Label htmlFor="nidi-number">Nomor NIDI</Label><Input id="nidi-number" required maxLength={100} value={value.nidiNumber ?? ""} onChange={(e) => set({ nidiNumber: e.target.value })} /></div>}
        </div>
        {value.installationType === "PLTD" && (
          <div className="space-y-2">
            <Label>IUPTLS / Wajib Lapor</Label>
            <YesNo id="iuptls" value={value.hasIuptls} onChange={(v) => set({ hasIuptls: v })} />
            <p className="text-xs text-muted-foreground">Di bawah {IUPTLS_THRESHOLD_KW} kW: Wajib Lapor; {IUPTLS_THRESHOLD_KW} kW ke atas: IUPTLS (per lokasi).</p>
          </div>
        )}
      </div>
      <div className="space-y-2"><Label htmlFor="discount-code">Kode diskon afiliasi (opsional)</Label><Input id="discount-code" maxLength={32} value={value.discountCode ?? ""} placeholder="Masukkan kode afiliasi" onChange={(e) => set({ discountCode: e.target.value.toUpperCase().trim() })} /><p className="text-xs text-muted-foreground">Kode aktif dari admin mengurangi total biaya sesuai persentase.</p></div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label>Provinsi</Label>
          <Select value={value.province} onValueChange={(p) => set({ province: p, city: Object.keys(TRANSPORT[p] ?? {})[0] ?? "" })}>
            <SelectTrigger aria-label="Provinsi"><SelectValue /></SelectTrigger>
            <SelectContent>{PROVINCES.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>Kabupaten / Kota</Label>
          <Select value={value.city} onValueChange={(c) => set({ city: c })}>
            <SelectTrigger aria-label="Kabupaten / Kota"><SelectValue /></SelectTrigger>
            <SelectContent>{cities.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
          </Select>
        </div>
      </div>
    </div>
  );
}

export function CostSummary({ value }: { value: PriceInput }) {
  const check = useServerFn(checkAffiliateCode);
  const code = value.discountCode?.trim().toUpperCase() ?? "";
  const discount = useQuery({ queryKey: ["affiliate-quote", code], queryFn: () => check({ data: { code } }), enabled: /^[A-Z0-9_-]{3,32}$/.test(code), retry: false, staleTime: 0 });
  const base = calculatePrice(value);
  const result = base.ok && code && discount.data ? applyDiscount(base, discount.data.code, discount.data.percent) : base;
  const codeError = code && (!/^[A-Z0-9_-]{3,32}$/.test(code) || discount.isError || (!discount.isPending && !discount.data));
  return (
    <div className="rounded-2xl border border-border bg-card p-6 shadow-card">
      <h3 className="font-bold text-primary-deep">Rincian biaya</h3>
      {codeError ? <p role="alert" className="mt-4 text-sm text-destructive">Kode diskon tidak valid, nonaktif, atau belum dapat diperiksa.</p> : code && discount.isPending ? <p className="mt-4 text-sm">Memeriksa kode diskon…</p> : result.ok ? (
        <>
          <ul className="mt-4 space-y-2 text-sm">
            {result.lines.map((l, i) => (
              <li key={i} className="grid grid-cols-[minmax(0,1fr)_auto] gap-3">
                <span className="text-muted-foreground">{l.label}</span>
                <span className="font-medium">{l.amount === 0 ? "Gratis" : formatRupiah(l.amount)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex items-center justify-between border-t border-border pt-4">
            <span className="font-semibold">Total</span>
            <span className="text-2xl font-extrabold text-primary" data-testid="total">{formatRupiah(result.total)}</span>
          </div>
          <p className="mt-2 text-xs text-muted-foreground">Total tanpa tambahan pajak.</p>
        </>
      ) : (
        <p className="mt-4 text-sm text-muted-foreground">{result.error}</p>
      )}
    </div>
  );
}
