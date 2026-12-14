import logo from "@/assets/logo_handal.png.asset.json";

export function LogoMark({ className = "h-9 w-9" }: { className?: string }) {
  return <img src={logo.url} alt="Logo Nalendra Handal Solusindo" className={`${className} object-contain`} />;
}
