import { Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { LogoMark } from "./Logo";

const links = [
  { to: "/", label: "Beranda" },
  { to: "/simulasi", label: "Simulasi Biaya" },
  { to: "/tentang", label: "Tentang & Kontak" },
] as const;

export function SiteHeader() {
  const { user, isAdmin } = useAuth();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  async function signOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }

  return (
    <header className="no-print sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
        <Link to="/" className="flex min-w-0 items-center gap-2">
          <LogoMark />
          <span className="min-w-0 leading-tight">
            <span className="block font-extrabold text-primary-deep">SLO Online</span>
            <span className="block truncate text-xs text-muted-foreground">PT. Nalendra Handal Solusindo</span>
          </span>
        </Link>
        <nav className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <Link key={l.to} to={l.to} className="rounded-md px-3 py-2 text-sm font-medium text-muted-foreground hover:text-foreground" activeProps={{ className: "text-primary" }} activeOptions={{ exact: true }}>
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-2 md:flex">
          {user ? (
            <>
              {isAdmin && (
                <Button asChild variant="ghost" size="sm"><Link to="/admin">Admin</Link></Button>
              )}
              <Button asChild variant="outline" size="sm"><Link to="/dashboard">Dasbor</Link></Button>
              <Button variant="ghost" size="sm" onClick={signOut}>Keluar</Button>
            </>
          ) : (
            <Button asChild variant="outline" size="sm"><Link to="/auth">Masuk</Link></Button>
          )}
          <Button asChild size="sm" className="bg-accent text-accent-foreground hover:bg-accent/90"><Link to="/ajukan">Ajukan SLO</Link></Button>
        </div>
        <button className="md:hidden" onClick={() => setOpen(!open)} aria-label="Menu">
          {open ? <X /> : <Menu />}
        </button>
      </div>
      {open && (
        <div className="flex flex-col gap-1 border-t border-border px-4 py-3 md:hidden" onClick={() => setOpen(false)}>
          {links.map((l) => (
            <Link key={l.to} to={l.to} className="py-2 font-medium">{l.label}</Link>
          ))}
          {user ? (
            <>
              <Link to="/dashboard" className="py-2 font-medium">Dasbor</Link>
              {isAdmin && <Link to="/admin" className="py-2 font-medium">Admin</Link>}
              <button className="py-2 text-left font-medium" onClick={signOut}>Keluar</button>
            </>
          ) : (
            <Link to="/auth" className="py-2 font-medium">Masuk</Link>
          )}
          <Button asChild className="mt-2 bg-accent text-accent-foreground"><Link to="/ajukan">Ajukan SLO</Link></Button>
        </div>
      )}
    </header>
  );
}
