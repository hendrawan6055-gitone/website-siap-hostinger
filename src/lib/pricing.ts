// Tarif SLO PT. Nalendra Handal Solusindo — sumber: SLO_Online.xlsx (Tabel Harga).
// Dipakai di server (perhitungan resmi) dan di browser (simulasi).

export type InstallationType = "TM" | "PLTD";
export type ServiceType = "baru" | "perpanjangan" | "perubahan_daya";

export type Unit = { capacity: number; qty: number };

type Band = { max: number; baru: number; perpanjangan: number; nidi: number; label: string };

// TM: kapasitas dalam kVA (input pengguna dalam VA, dibagi 1000).
export const TM_BANDS: Band[] = [
  { max: 555, baru: 13_500_000, perpanjangan: 10_800_000, nidi: 1_500_000, label: "s.d. 555 kVA" },
  { max: 1_100, baru: 15_500_000, perpanjangan: 12_400_000, nidi: 2_000_000, label: "> 555 kVA s.d. 1,1 MVA" },
  { max: 2_000, baru: 18_000_000, perpanjangan: 14_400_000, nidi: 3_000_000, label: "> 1,1 MVA s.d. 2 MVA" },
  { max: 3_000, baru: 20_500_000, perpanjangan: 16_400_000, nidi: 4_000_000, label: "> 2 s.d. 3 MVA" },
  { max: 4_000, baru: 23_000_000, perpanjangan: 18_400_000, nidi: 5_000_000, label: "> 3 s.d. 4 MVA" },
  { max: 5_000, baru: 25_500_000, perpanjangan: 20_400_000, nidi: 6_000_000, label: "> 4 s.d. 5 MVA" },
  { max: 6_000, baru: 27_500_000, perpanjangan: 22_000_000, nidi: 7_000_000, label: "> 5 s.d. 6 MVA" },
  { max: 7_000, baru: 30_000_000, perpanjangan: 24_000_000, nidi: 8_000_000, label: "> 6 s.d. 7 MVA" },
  { max: 8_000, baru: 32_500_000, perpanjangan: 26_000_000, nidi: 9_000_000, label: "> 7 s.d. 8 MVA" },
  { max: 9_000, baru: 35_000_000, perpanjangan: 28_000_000, nidi: 10_000_000, label: "> 8 s.d. 9 MVA" },
  { max: 10_000, baru: 37_500_000, perpanjangan: 30_000_000, nidi: 11_000_000, label: "> 9 s.d. 10 MVA" },
];

// PLTD: kapasitas dalam kW. Batas bawah inklusif ("≥ 50 sd 100").
export const PLTD_BANDS: (Band & { min: number })[] = [
  { min: 0, max: 50, baru: 7_000_000, perpanjangan: 7_000_000, nidi: 1_000_000, label: "s.d. 50 kW" },
  { min: 50, max: 100, baru: 9_000_000, perpanjangan: 9_000_000, nidi: 1_500_000, label: "≥ 50 s.d. 100 kW" },
  { min: 100, max: 200, baru: 11_000_000, perpanjangan: 10_000_000, nidi: 2_000_000, label: "≥ 100 s.d. 200 kW" },
  { min: 200, max: 600, baru: 13_500_000, perpanjangan: 11_000_000, nidi: 3_000_000, label: "≥ 200 s.d. 600 kW" },
  { min: 600, max: 1_100, baru: 16_200_000, perpanjangan: 12_000_000, nidi: 5_000_000, label: "≥ 600 s.d. 1.100 kW" },
  { min: 1_100, max: 2_000, baru: 18_900_000, perpanjangan: 13_000_000, nidi: 7_500_000, label: "≥ 1.100 s.d. 2.000 kW" },
];

export const IUPTLS_THRESHOLD_KW = 500;
export const IUPTLS_FEES: Record<string, { wajibLapor: number; izinOperasi: number }> = {
  Banten: { wajibLapor: 7_000_000, izinOperasi: 14_500_000 },
  "DKI Jakarta": { wajibLapor: 5_000_000, izinOperasi: 10_000_000 },
  "Jawa Barat": { wajibLapor: 7_000_000, izinOperasi: 15_000_000 },
};

export const TRANSPORT: Record<string, Record<string, number>> = {
  "DKI Jakarta": {
    "Jakarta Selatan": 0, "Jakarta Timur": 0, "Jakarta Pusat": 0, "Jakarta Barat": 0,
    "Jakarta Utara": 0, "Kep. Seribu": 750_000,
  },
  Banten: {
    "Kab. Lebak": 1_500_000, "Kab. Pandeglang": 1_500_000, "Kab. Serang": 1_500_000,
    "Kab. Tangerang": 750_000, "Kota Cilegon": 1_500_000, "Kota Serang": 1_500_000,
    "Kota Tangerang": 1_500_000, "Kota Tangerang Selatan": 1_500_000,
  },
  "Jawa Barat": {
    "Kab. Bandung": 1_750_000, "Kab. Bandung Barat": 1_750_000, "Kab. Bekasi": 750_000,
    "Kab. Bogor": 0, "Kab. Ciamis": 2_750_000, "Kab. Cianjur": 1_500_000, "Kab. Cirebon": 1_750_000,
    "Kab. Garut": 2_750_000, "Kab. Indramayu": 1_750_000, "Kab. Karawang": 750_000,
    "Kab. Kuningan": 2_750_000, "Kab. Majalengka": 1_750_000, "Kab. Purwakarta": 1_500_000,
    "Kab. Pangandaran": 2_750_000, "Kab. Subang": 1_500_000, "Kab. Sukabumi": 1_500_000,
    "Kab. Sumedang": 1_750_000, "Kab. Tasikmalaya": 2_750_000, "Kota Bandung": 1_750_000,
    "Kota Banjar": 2_750_000, "Kota Bekasi": 0, "Kota Bogor": 0, "Kota Cimahi": 0,
    "Kota Depok": 0, "Kota Cirebon": 1_750_000, "Kota Sukabumi": 1_500_000,
    "Kota Tasikmalaya": 2_750_000,
  },
};

export const PROVINCES = Object.keys(TRANSPORT);

export type PriceInput = {
  installationType: InstallationType;
  serviceType: ServiceType;
  units: Unit[];
  hasNidi: boolean;
  hasIuptls: boolean;
  province: string;
  city: string;
  oldRegisterNo?: string;
  nidiNumber?: string;
  discountCode?: string;
};

export type CostLine = { label: string; amount: number };
export type PriceResult = { ok: true; lines: CostLine[]; total: number } | { ok: false; error: string };

export function documentError(input: PriceInput): string | null {
  if (input.serviceType !== "baru" && !input.oldRegisterNo?.trim()) return "No. Register SLO lama wajib diisi.";
  if (input.hasNidi && !input.nidiNumber?.trim()) return "Nomor NIDI wajib diisi jika sudah ada.";
  return null;
}

export function applyDiscount(price: Extract<PriceResult, { ok: true }>, code: string, percent: number) {
  if (!Number.isFinite(percent) || percent <= 0 || percent > 100) throw new Error("Persentase diskon tidak valid.");
  const amount = Math.round(price.total * percent / 100);
  return { ...price, lines: [...price.lines, { label: `Diskon afiliasi ${code} (${percent}%)`, amount: -amount }], total: price.total - amount, discountAmount: amount };
}

export function capacityBands(type: InstallationType) {
  return type === "TM" ? TM_BANDS.map((b, i) => ({ ...b, capacity: b.max * 1000, key: String(i) })) : PLTD_BANDS.map((b, i) => ({ ...b, capacity: b.min || 1, key: String(i) }));
}

export function capacityBandKey(type: InstallationType, capacity: number) {
  const band = findBand(type, capacity);
  const bands = type === "TM" ? TM_BANDS : PLTD_BANDS;
  return capacity > 0 && band ? String(bands.indexOf(band)) : "";
}

/** Kapasitas unit dalam satuan tabel: kVA untuk TM (input VA), kW untuk PLTD. */
function findBand(type: InstallationType, capacity: number): Band | undefined {
  if (type === "TM") {
    const kva = capacity / 1000;
    return TM_BANDS.find((b) => kva <= b.max);
  }
  return PLTD_BANDS.find((b) => capacity >= b.min && (capacity < b.max || (b.max === 2_000 && capacity <= 2_000)));
}

export function unitLabel(type: InstallationType) {
  return type === "TM" ? "VA" : "kW";
}

export function calculatePrice(input: PriceInput): PriceResult {
  const { installationType: type } = input;
  if (input.units.length === 0) return { ok: false, error: "Tambahkan minimal satu unit." };
  const cityFees = TRANSPORT[input.province];
  const transport = cityFees?.[input.city];
  if (transport === undefined) return { ok: false, error: "Lokasi di luar wilayah layanan." };

  const lines: CostLine[] = [];
  const u = unitLabel(type);
  // Perubahan daya dihitung dengan tarif SLO baru.
  const tier = input.serviceType === "perpanjangan" ? "perpanjangan" : "baru";

  for (const [i, unit] of input.units.entries()) {
    if (!(unit.capacity > 0) || !Number.isInteger(unit.qty) || unit.qty < 1) {
      return { ok: false, error: `Unit ${i + 1}: kapasitas dan jumlah harus diisi.` };
    }
    const band = findBand(type, unit.capacity);
    if (!band) {
      return { ok: false, error: `Unit ${i + 1}: kapasitas di luar tabel tarif (maks. ${type === "TM" ? "10.000.000 VA" : "2.000 kW"}).` };
    }
    const cap = unit.capacity.toLocaleString("id-ID");
    lines.push({ label: `Biaya SLO ${type} ${cap} ${u} × ${unit.qty} unit`, amount: band[tier] * unit.qty });
    if (!input.hasNidi) {
      lines.push({ label: `Biaya NIDI ${cap} ${u} × ${unit.qty} unit`, amount: band.nidi * unit.qty });
    }
  }

  if (type === "PLTD" && !input.hasIuptls) {
    const fees = IUPTLS_FEES[input.province];
    if (!fees) return { ok: false, error: "Tarif IUPTLS tidak tersedia untuk provinsi ini." };
    const totalKw = input.units.reduce((s, x) => s + x.capacity * x.qty, 0);
    lines.push(
      totalKw < IUPTLS_THRESHOLD_KW
        ? { label: `Wajib Lapor (total ${totalKw.toLocaleString("id-ID")} kW)`, amount: fees.wajibLapor }
        : { label: `IUPTLS / Izin Operasi (total ${totalKw.toLocaleString("id-ID")} kW)`, amount: fees.izinOperasi },
    );
  }

  lines.push({ label: `Biaya transportasi ${input.city}`, amount: transport });
  return { ok: true, lines, total: lines.reduce((s, l) => s + l.amount, 0) };
}

export function formatRupiah(n: number) {
  return "Rp " + n.toLocaleString("id-ID");
}

export const STAGES = [
  "Evaluasi Dokumen",
  "Laporan",
  "Registrasi",
  "Penerbitan",
  "Terbit Sertifikat",
] as const;

export const PAYMENT_LABEL: Record<string, string> = {
  belum_bayar: "Belum dibayar",
  menunggu_verifikasi: "Menunggu verifikasi",
  lunas: "Lunas",
  ditolak: "Bukti ditolak",
};

export const SERVICE_LABEL: Record<string, string> = {
  baru: "SLO Baru",
  perpanjangan: "Perpanjangan",
  perubahan_daya: "Perubahan Daya",
};

export const DAILY_INSPECTION_QUOTA = 3;
