import { describe, expect, it } from "vitest";
import { inspectionDateError, inspectionWindow, validProofPath } from "@/lib/application-rules";

const now = new Date("2026-12-15T01:00:00Z");
describe("Aturan permohonan", () => {
  it("jadwal memerlukan pembayaran lunas", () => {
    expect(inspectionDateError("2026-12-18", "belum_bayar", 0, now)).toContain("terverifikasi");
    expect(inspectionDateError("2026-12-18", "lunas", 1, now)).toBeNull();
  });
  it("jadwal minimal tiga hari dan hanya hari kerja", () => {
    expect(inspectionDateError("2026-12-17", "lunas", 1, now)).toContain("3 sampai 63");
    expect(inspectionDateError("2026-12-19", "lunas", 1, now)).toContain("hari kerja");
  });
  it("menolak tanggal tidak valid dan perubahan setelah laporan", () => {
    expect(inspectionDateError("2026-02-30", "lunas", 1, now)).toBe("Tanggal tidak valid.");
    expect(inspectionDateError("2026-12-18", "lunas", 2, now)).toContain("laporan");
  });
  it("rentang mengikuti tanggal Indonesia, termasuk batas tengah malam", () => {
    expect(inspectionWindow(new Date("2026-12-14T18:00:00Z")).min).toBe("2026-12-18");
    expect(inspectionDateError("2027-03-01", "lunas", 1, now)).toContain("3 sampai 63");
  });
  it("bukti transfer harus milik pemohon dan permohonan yang sama", () => {
    expect(validProofPath("user/app-123.png", "user", "app")).toBe(true);
    expect(validProofPath("other/app-123.png", "user", "app")).toBe(false);
    expect(validProofPath("user/other-123.png", "user", "app")).toBe(false);
    expect(validProofPath("user/app-123.html", "user", "app")).toBe(false);
  });
});