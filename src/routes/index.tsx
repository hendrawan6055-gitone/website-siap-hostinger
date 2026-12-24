import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BellRing, CalendarCheck, ClipboardList, CreditCard, Download, FileSearch, Fingerprint, Gauge, Printer, ShieldCheck, Bot, Lock, ScanLine, Zap, Factory } from "lucide-react";
import { Button } from "@/components/ui/button";
import hero from "@/assets/hero.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "SLO Online — Sertifikat Laik Operasi TM & PLTD" },
      { name: "description", content: "Ajukan SLO Tegangan Menengah dan PLTD secara online bersama PT. Nalendra Handal Solusindo. Simulasi biaya, jadwal inspeksi, dan sertifikat PDF." },
      { property: "og:title", content: "SLO Online — Sertifikat Laik Operasi TM & PLTD" },
      { property: "og:description", content: "Pengajuan SLO empat tahap, pantau lima tahap, unduh sertifikat PDF." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const submitSteps = [
  { icon: Fingerprint, title: "Otentikasi Ganda", desc: "Daftar dengan email terverifikasi dan nomor WhatsApp." },
  { icon: ClipboardList, title: "Input Unit Dinamis", desc: "Isi data spesifik setiap unit, kapasitas, dan lokasi instalasi." },
  { icon: CreditCard, title: "Konfirmasi Pembayaran", desc: "Rincian biaya transparan dan status pembayaran terpantau." },
  { icon: CalendarCheck, title: "Kalender Penjadwalan", desc: "Pilih sendiri tanggal inspeksi yang masih tersedia." },
];
const monitorSteps = ["Evaluasi Dokumen", "Laporan", "Registrasi", "Penerbitan", "Terbit Sertifikat"];
const security = [
  { icon: ShieldCheck, title: "Firewall Web" },
  { icon: Bot, title: "Penapis Spam Bot" },
  { icon: Lock, title: "Verifikasi Akun" },
  { icon: ScanLine, title: "Berkas Aman & Privat" },
];

function Index() {
  return (
    <>
      <section className="bg-hero text-primary-foreground">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 md:grid-cols-2 md:py-24">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-primary-foreground/15 px-3 py-1 text-xs font-semibold">
              <Zap className="h-3.5 w-3.5 text-highlight" /> Portal Digital SLO
            </span>
            <h1 className="mt-5 text-3xl font-extrabold leading-tight sm:text-4xl lg:text-5xl">
              <span className="block text-balance">Sertifikat Laik Operasi, <span className="whitespace-nowrap">3T</span></span>{" "}
              <span className="mt-2 block whitespace-nowrap text-[clamp(1.25rem,6.5vw,2rem)] text-highlight md:text-2xl lg:text-3xl xl:text-4xl">Tuntas&nbsp;Tanpa&nbsp;Tatap</span>
            </h1>
            <p className="mt-5 max-w-lg text-lg opacity-90">
              Ajukan SLO instalasi Tegangan Menengah dan PLTD secara online, pilih jadwal inspeksi, pantau prosesnya, lalu unduh sertifikat Anda.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg" className="bg-accent text-accent-foreground hover:bg-accent/90">
                <Link to="/ajukan">Ajukan SLO <ArrowRight className="ml-1 h-4 w-4" /></Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="border-primary-foreground/40 bg-transparent text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground">
                <Link to="/simulasi">Hitung Biaya</Link>
              </Button>
            </div>
          </div>
          <img src={hero} alt="Teknisi memeriksa panel tegangan menengah dan genset" width={1472} height={1104} fetchPriority="high" className="aspect-[4/3] w-full rounded-2xl object-cover shadow-2xl ring-4 ring-primary-foreground/20" />
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="grid gap-6 md:grid-cols-2">
          {[
            { icon: Gauge, title: "SLO Tegangan Menengah (TM)", desc: "Untuk instalasi pelanggan TM hingga 10 MVA: SLO baru, perpanjangan, atau perubahan daya terpasang." },
            { icon: Factory, title: "SLO PLTD", desc: "Untuk pembangkit diesel hingga 2.000 kW per unit, termasuk pengurusan Wajib Lapor / IUPTLS dan NIDI." },
          ].map((c) => (
            <div key={c.title} className="rounded-2xl border border-border bg-card p-7 shadow-card">
              <c.icon className="h-10 w-10 text-primary" />
              <h2 className="mt-4 text-xl font-bold">{c.title}</h2>
              <p className="mt-2 text-muted-foreground">{c.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-secondary/60 py-16">
        <div className="mx-auto grid max-w-6xl gap-12 px-4 lg:grid-cols-2">
          <div>
            <h2 className="text-3xl font-extrabold text-primary-deep">Pengajuan empat tahap</h2>
            <ol className="mt-8 space-y-4">
              {submitSteps.map((s, i) => (
                <li key={s.title} className="flex gap-4 rounded-xl bg-card p-5 shadow-card">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-highlight font-extrabold text-accent-foreground">{i + 1}</span>
                  <div className="min-w-0">
                    <p className="flex items-center gap-2 font-bold"><s.icon className="h-4 w-4 text-primary" /> {s.title}</p>
                    <p className="text-sm text-muted-foreground">{s.desc}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <div>
            <h2 className="text-3xl font-extrabold text-primary-deep">Pemantauan lima tahap</h2>
            <ol className="mt-8 space-y-3">
              {monitorSteps.map((s, i) => (
                <li key={s} className="flex items-center gap-4 rounded-xl bg-primary px-5 py-4 text-primary-foreground" style={{ marginLeft: `${i * 14}px` }}>
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-primary-foreground/20 text-sm font-bold">{i + 1}</span>
                  <span className="font-semibold">{s}</span>
                </li>
              ))}
            </ol>
            <div className="mt-8 grid grid-cols-3 gap-3 rounded-2xl bg-card p-5 text-center text-sm shadow-card">
              <div><BellRing className="mx-auto h-7 w-7 text-primary" /><p className="mt-2 font-medium">Status real-time</p></div>
              <div><Printer className="mx-auto h-7 w-7 text-primary" /><p className="mt-2 font-medium">Cetak tiket inspeksi</p></div>
              <div><Download className="mx-auto h-7 w-7 text-primary" /><p className="mt-2 font-medium">Unduh sertifikat PDF</p></div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="text-center text-3xl font-extrabold text-primary-deep">Proteksi sistem berlapis</h2>
        <p className="mx-auto mt-3 max-w-xl text-center text-muted-foreground">Data dan dokumen Anda disimpan privat, hanya dapat diakses Anda dan petugas kami.</p>
        <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-4">
          {security.map((s) => (
            <div key={s.title} className="rounded-xl border border-border bg-card p-6 text-center">
              <s.icon className="mx-auto h-9 w-9 text-primary" />
              <p className="mt-3 font-semibold">{s.title}</p>
            </div>
          ))}
        </div>
        <div className="mt-14 flex flex-col items-center gap-4 rounded-2xl bg-hero p-10 text-center text-primary-foreground">
          <FileSearch className="h-10 w-10 text-highlight" />
          <h2 className="text-2xl font-extrabold">Siap mengurus SLO Anda?</h2>
          <Button asChild size="lg" className="bg-accent text-accent-foreground hover:bg-accent/90"><Link to="/ajukan">Mulai Pengajuan</Link></Button>
        </div>
      </section>
    </>
  );
}
