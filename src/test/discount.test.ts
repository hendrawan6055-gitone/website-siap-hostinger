import { describe, expect, it } from "vitest";
import { applyDiscount, calculatePrice, capacityBands, capacityBandKey, documentError } from "@/lib/pricing";

describe("Dokumen dan afiliasi", () => {
  const input = { installationType: "TM", serviceType: "baru", units: [{ capacity: 555000, qty: 1 }], hasNidi: true, hasIuptls: true, province: "DKI Jakarta", city: "Jakarta Selatan", nidiNumber: "NIDI-123" } as const;
  it("perpanjangan dan perubahan wajib nomor register lama", () => {
    for (const serviceType of ["perpanjangan", "perubahan_daya"] as const) {
      expect(documentError({ ...input, units: [...input.units], serviceType })).toContain("Register");
      expect(documentError({ ...input, units: [...input.units], serviceType, oldRegisterNo: "SLO-123" })).toBeNull();
    }
  });
  it("NIDI sudah ada wajib nomor, NIDI belum ada tidak wajib", () => {
    expect(documentError({ ...input, units: [...input.units], nidiNumber: " " })).toContain("NIDI");
    expect(documentError({ ...input, units: [...input.units], hasNidi: false, nidiNumber: "" })).toBeNull();
  });
  it("diskon persentase mengurangi total dan muncul pada rincian", () => {
    const price = calculatePrice({ ...input, units: [...input.units] });
    if (!price.ok) throw new Error(price.error);
    const result = applyDiscount(price, "MITRA", 10);
    expect(result.discountAmount).toBe(1350000);
    expect(result.total).toBe(12150000);
    expect(result.lines.at(-1)?.amount).toBe(-1350000);
    expect(applyDiscount(price, "FULL", 100).total).toBe(0);
    expect(() => applyDiscount(price, "BAD", 101)).toThrow();
  });
  it("setiap pilihan kapasitas memiliki harga kelompok yang sesuai", () => {
    for (const type of ["TM", "PLTD"] as const) for (const band of capacityBands(type)) {
      expect(capacityBandKey(type, band.capacity)).toBe(band.key);
      const result = calculatePrice({ ...input, installationType: type, units: [{ capacity: band.capacity, qty: 1 }] });
      expect(result.ok && result.total).toBe(band.baru);
    }
  });
});