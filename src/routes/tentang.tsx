import { createFileRoute } from "@tanstack/react-router";
import { Mail, MapPin, MessageCircle } from "lucide-react";

export const Route = createFileRoute("/tentang")({
  head: () => ({
    meta: [
      { title: "Tentang & Kontak — SLO Online Nalendra" },
      { name: "description", content: "PT. Nalendra Handal Solusindo melayani sertifikasi laik operasi instalasi TM dan PLTD di DKI Jakarta, Banten, dan Jawa Barat." },
      { property: "og:title", content: "Tentang & Kontak — SLO Online Nalendra" },
      { property: "og:description", content: "Hubungi tim SLO Online PT. Nalendra Handal Solusindo." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: About,
});

// TODO: ganti dengan kontak resmi perusahaan.
const WA = "6281200000000";

function About() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-14">
      <h1 className="text-3xl font-extrabold text-primary-deep">Tentang Kami</h1>
      <p className="mt-4 text-lg text-muted-foreground">
        PT. Nalendra Handal Solusindo membantu pemilik instalasi Tegangan Menengah dan Pembangkit Listrik Tenaga Diesel memperoleh Sertifikat Laik Operasi secara cepat dan transparan, mulai dari evaluasi dokumen, inspeksi lapangan, hingga penerbitan sertifikat.
      </p>
      <div className="mt-10 grid gap-4 md:grid-cols-3">
        <a href={`https://wa.me/${WA}`} target="_blank" rel="noreferrer" className="rounded-xl border border-border bg-card p-6 shadow-card">
          <MessageCircle className="h-8 w-8 text-success" />
          <p className="mt-3 font-bold">WhatsApp</p>
          <p className="text-sm text-muted-foreground">+62 812-0000-0000</p>
        </a>
        <a href="mailto:info@nalendra.co.id" className="rounded-xl border border-border bg-card p-6 shadow-card">
          <Mail className="h-8 w-8 text-primary" />
          <p className="mt-3 font-bold">Email</p>
          <p className="text-sm text-muted-foreground">info@nalendra.co.id</p>
        </a>
        <div className="rounded-xl border border-border bg-card p-6 shadow-card">
          <MapPin className="h-8 w-8 text-accent" />
          <p className="mt-3 font-bold">Wilayah Layanan</p>
          <p className="text-sm text-muted-foreground">DKI Jakarta, Banten, Jawa Barat</p>
        </div>
      </div>
    </div>
  );
}
