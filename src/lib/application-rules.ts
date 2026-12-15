export function inspectionWindow(now = new Date()) {
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
  const offset = (days: number) => {
    const date = new Date(`${today}T00:00:00Z`);
    date.setUTCDate(date.getUTCDate() + days);
    return date.toISOString().slice(0, 10);
  };
  return { min: offset(3), max: offset(63) };
}

export function inspectionDateError(date: string, paymentStatus: string, stage: number, now = new Date()): string | null {
  if (paymentStatus !== "lunas") return "Jadwal dapat dipilih setelah pembayaran terverifikasi.";
  if (stage >= 2) return "Jadwal tidak dapat diubah setelah proses laporan dimulai.";
  const chosen = new Date(`${date}T00:00:00Z`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(chosen.getTime()) || chosen.toISOString().slice(0, 10) !== date) return "Tanggal tidak valid.";
  const { min, max } = inspectionWindow(now);
  if (date < min || date > max) return "Pilih tanggal antara 3 sampai 63 hari dari sekarang.";
  if (chosen.getUTCDay() === 0 || chosen.getUTCDay() === 6) return "Inspeksi hanya hari kerja.";
  return null;
}

export function validProofPath(path: string, userId: string, applicationId: string) {
  const prefix = `${userId}/${applicationId}-`;
  return path.startsWith(prefix) && /^\d+\.(jpg|jpeg|png|webp|pdf)$/i.test(path.slice(prefix.length));
}