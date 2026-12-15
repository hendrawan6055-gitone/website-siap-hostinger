import { describe, expect, it } from "vitest";
import { calculatePrice } from "@/lib/pricing";

const base = { hasNidi: true, hasIuptls: true, province: "DKI Jakarta", city: "Jakarta Selatan" } as const;

describe("Tarif SLO", () => {
  it("total tanpa tambahan pajak sama dengan jumlah rincian tarif", () => {
    const r = calculatePrice({ ...base, hasNidi: false, installationType: "TM", serviceType: "baru", units: [{ capacity: 500_000, qty: 1 }] });
    expect(r.ok && r.total).toBe(15_000_000);
    expect(r.ok && r.lines.reduce((sum, line) => sum + line.amount, 0)).toBe(15_000_000);
  });
  it("TM baru 500.000 VA × 2 unit = 2 × 13,5 jt", () => {
    const r = calculatePrice({ ...base, installationType: "TM", serviceType: "baru", units: [{ capacity: 500_000, qty: 2 }] });
    expect(r.ok && r.total).toBe(27_000_000);
  });
  it("TM perpanjangan memakai tarif perpanjangan", () => {
    const r = calculatePrice({ ...base, installationType: "TM", serviceType: "perpanjangan", units: [{ capacity: 600_000, qty: 1 }] });
    expect(r.ok && r.total).toBe(12_400_000);
  });
  it("PLTD 50 kW masuk band ≥ 50 s.d. 100", () => {
    const r = calculatePrice({ ...base, installationType: "PLTD", serviceType: "baru", units: [{ capacity: 50, qty: 1 }] });
    expect(r.ok && r.total).toBe(9_000_000);
  });
  it("NIDI ditagih per unit bila belum punya", () => {
    const r = calculatePrice({ ...base, hasNidi: false, installationType: "PLTD", serviceType: "baru", units: [{ capacity: 40, qty: 2 }] });
    expect(r.ok && r.total).toBe(2 * 7_000_000 + 2 * 1_000_000);
  });
  it("PLTD tanpa izin: < 500 kW Wajib Lapor, ≥ 500 kW Izin Operasi", () => {
    const wl = calculatePrice({ ...base, hasIuptls: false, installationType: "PLTD", serviceType: "baru", units: [{ capacity: 200, qty: 2 }] });
    expect(wl.ok && wl.total).toBe(2 * 13_500_000 + 5_000_000);
    const io = calculatePrice({ ...base, hasIuptls: false, province: "Jawa Barat", city: "Kota Bogor", installationType: "PLTD", serviceType: "baru", units: [{ capacity: 250, qty: 2 }] });
    expect(io.ok && io.total).toBe(2 * 13_500_000 + 15_000_000);
  });
  it("Transport sesuai kab/kota", () => {
    const r = calculatePrice({ ...base, province: "Banten", city: "Kab. Lebak", installationType: "TM", serviceType: "baru", units: [{ capacity: 100_000, qty: 1 }] });
    expect(r.ok && r.total).toBe(13_500_000 + 1_500_000);
  });
  it("Menolak kapasitas di luar tabel", () => {
    const r = calculatePrice({ ...base, installationType: "PLTD", serviceType: "baru", units: [{ capacity: 2_500, qty: 1 }] });
    expect(r.ok).toBe(false);
  });
});
