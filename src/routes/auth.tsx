import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Masuk / Daftar — SLO Online" },
      { name: "description", content: "Masuk atau daftar akun SLO Online untuk mengajukan dan memantau permohonan SLO." },
      { property: "og:title", content: "Masuk / Daftar — SLO Online" },
      { property: "og:description", content: "Akun SLO Online PT. Nalendra Handal Solusindo." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  useEffect(() => {
    let active = true;
    void supabase.auth.getSession().then(({ data }) => {
      if (active && data.session) void navigate({ to: "/dashboard", replace: true });
    });
    return () => { active = false; };
  }, [navigate]);

  async function signIn(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true);
    const { error } = await supabase.auth.signInWithPassword({ email: String(f.get("email")), password: String(f.get("password")) });
    setBusy(false);
    if (error) { toast.error(error.message.includes("confirmed") ? "Email belum diverifikasi. Cek kotak masuk Anda." : "Email atau kata sandi salah."); return; }
    navigate({ to: "/dashboard" });
  }

  async function signUp(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const phone = String(f.get("phone")).replace(/[^0-9+]/g, "");
    if (phone.length < 9) { toast.error("Nomor WhatsApp tidak valid."); return; }
    setBusy(true);
    const { error } = await supabase.auth.signUp({
      email: String(f.get("email")),
      password: String(f.get("password")),
      options: { emailRedirectTo: window.location.origin + "/dashboard", data: { full_name: String(f.get("name")), phone } },
    });
    setBusy(false);
    if (error) { toast.error(error.message); return; }
    setSent(true);
  }

  async function forgot() {
    const email = (document.getElementById("login-email") as HTMLInputElement | null)?.value;
    if (!email) { toast.error("Isi email terlebih dahulu."); return; }
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/reset-password` });
    if (error) { toast.error("Tautan belum terkirim. Silakan coba lagi."); return; }
    toast.success("Tautan atur ulang kata sandi telah dikirim ke email Anda.");
  }

  async function google() {
    const r = await lovable.auth.signInWithOAuth("google", { redirect_uri: window.location.origin + "/auth" });
    if (r.error) toast.error("Gagal masuk dengan Google.");
    else if (!r.redirected) navigate({ to: "/dashboard" });
  }

  return (
    <div className="mx-auto max-w-md px-4 py-14">
      <div className="rounded-2xl border border-border bg-card p-7 shadow-card">
        <h1 className="text-2xl font-extrabold text-primary-deep">Akun SLO Online</h1>
        {sent ? (
          <p className="mt-6 rounded-lg bg-secondary p-4 text-sm">Pendaftaran berhasil. Kami telah mengirim tautan verifikasi ke email Anda — klik tautan tersebut untuk mengaktifkan akun.</p>
        ) : (
          <Tabs defaultValue="masuk" className="mt-6">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="masuk">Masuk</TabsTrigger>
              <TabsTrigger value="daftar">Daftar</TabsTrigger>
            </TabsList>
            <TabsContent value="masuk">
              <form onSubmit={signIn} className="mt-4 space-y-4">
                <div className="space-y-2"><Label htmlFor="login-email">Email</Label><Input id="login-email" name="email" type="email" required /></div>
                <div className="space-y-2"><Label htmlFor="login-password">Kata sandi</Label><Input id="login-password" name="password" type="password" required /></div>
                <Button type="submit" className="w-full" disabled={busy}>Masuk</Button>
                <button type="button" onClick={forgot} className="text-sm text-primary underline">Lupa kata sandi?</button>
              </form>
            </TabsContent>
            <TabsContent value="daftar">
              <form onSubmit={signUp} className="mt-4 space-y-4">
                <div className="space-y-2"><Label htmlFor="su-name">Nama lengkap</Label><Input id="su-name" name="name" required minLength={2} /></div>
                <div className="space-y-2"><Label htmlFor="su-email">Email</Label><Input id="su-email" name="email" type="email" required /></div>
                <div className="space-y-2"><Label htmlFor="su-phone">No. HP (WhatsApp)</Label><Input id="su-phone" name="phone" type="tel" placeholder="08xxxxxxxxxx" required /></div>
                <div className="space-y-2"><Label htmlFor="su-password">Kata sandi</Label><Input id="su-password" name="password" type="password" required minLength={8} /></div>
                <Button type="submit" className="w-full" disabled={busy}>Daftar</Button>
              </form>
            </TabsContent>
          </Tabs>
        )}
        <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground"><span className="h-px flex-1 bg-border" />atau<span className="h-px flex-1 bg-border" /></div>
        <Button variant="outline" className="w-full" onClick={google}>
          <svg viewBox="0 0 48 48" className="mr-2 h-4 w-4" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2c-2 1.5-4.5 2.4-7.2 2.4-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>
          Lanjutkan dengan Google
        </Button>
      </div>
    </div>
  );
}
