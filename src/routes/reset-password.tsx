import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/reset-password")({
  head: () => ({ meta: [{ title: "Atur Ulang Kata Sandi — SLO Online" }, { name: "robots", content: "noindex" }] }),
  component: Reset,
});

function Reset() {
  const navigate = useNavigate();
  const [pw, setPw] = useState("");
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const { error } = await supabase.auth.updateUser({ password: pw });
    if (error) { toast.error("Gagal mengubah kata sandi. Buka ulang tautan dari email."); return; }
    toast.success("Kata sandi diperbarui.");
    navigate({ to: "/dashboard" });
  }
  return (
    <form onSubmit={submit} className="mx-auto mt-14 max-w-md space-y-4 rounded-2xl border border-border bg-card p-7">
      <h1 className="text-2xl font-extrabold">Kata sandi baru</h1>
      <div className="space-y-2"><Label htmlFor="pw">Kata sandi</Label><Input id="pw" type="password" minLength={8} required value={pw} onChange={(e) => setPw(e.target.value)} /></div>
      <Button type="submit" className="w-full">Simpan</Button>
    </form>
  );
}
