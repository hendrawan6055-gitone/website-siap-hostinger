import { Link } from "@tanstack/react-router";
import { LogoMark } from "./Logo";

export function SiteFooter() {
  return (
    <footer className="no-print mt-20 bg-primary-deep text-primary-foreground">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 md:grid-cols-3">
        <div>
          <div className="flex items-center gap-2"><LogoMark /><span className="font-extrabold">SLO Online</span></div>
          <p className="mt-3 text-sm opacity-80">Layanan Sertifikat Laik Operasi untuk instalasi Tegangan Menengah dan PLTD oleh PT. Nalendra Handal Solusindo.</p>
        </div>
        <div className="text-sm">
          <p className="font-semibold">Layanan</p>
          <ul className="mt-3 space-y-2 opacity-80">
            <li><Link to="/simulasi">Simulasi Biaya</Link></li>
            <li><Link to="/ajukan">Ajukan SLO</Link></li>
            <li><Link to="/dashboard">Pantau Permohonan</Link></li>
          </ul>
        </div>
        <div className="text-sm">
          <p className="font-semibold">Wilayah layanan</p>
          <p className="mt-3 opacity-80">DKI Jakarta, Banten, dan Jawa Barat.</p>
          <p className="mt-3"><Link to="/tentang" className="underline">Hubungi kami</Link></p>
        </div>
      </div>
      <div className="border-t border-primary-foreground/15 py-4 text-center text-xs opacity-70">© {new Date().getFullYear()} PT. Nalendra Handal Solusindo</div>
    </footer>
  );
}
