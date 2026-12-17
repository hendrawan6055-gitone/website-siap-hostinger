import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { saveAffiliateCode, toggleAffiliateCode } from "@/lib/affiliates.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function AffiliateManager() {
  const [page, setPage] = useState(0);
  const qc = useQueryClient();
  const save = useServerFn(saveAffiliateCode);
  const toggle = useServerFn(toggleAffiliateCode);
  const [form, setForm] = useState({ code: "", affiliateName: "", percent: "" });
  const list = useQuery({ queryKey: ["affiliate-codes", page], queryFn: async () => {
    const { data, count, error } = await supabase.from("affiliate_codes").select("*", { count: "exact" }).order("created_at", { ascending: false }).order("id").range(page * 20, page * 20 + 19);
    if (error) throw new Error("Daftar afiliasi belum dapat dimuat.");
    return { rows: data, count: count ?? 0 };
  } });
  const refresh = () => qc.invalidateQueries({ queryKey: ["affiliate-codes"] });
  const create = useMutation({ mutationFn: save, onSuccess: async () => { setForm({ code: "", affiliateName: "", percent: "" }); await refresh(); toast.success("Kode afiliasi tersimpan."); }, onError: (e) => toast.error(e.message) });
  const change = useMutation({ mutationFn: toggle, onSuccess: async () => { await refresh(); await qc.invalidateQueries({ queryKey: ["affiliate-quote"] }); }, onError: (e) => toast.error(e.message) });
  return <section className="mt-8 rounded-xl border border-border bg-card p-6">
    <h2 className="text-xl font-bold text-primary-deep">Kode diskon afiliasi</h2>
    <p className="mt-2 text-sm text-muted-foreground">Buat kode dan tentukan persentase potongan total. Nonaktifkan kode agar tidak dapat digunakan untuk pengajuan baru.</p>
    <form className="mt-4 grid gap-4 sm:grid-cols-3" onSubmit={(e) => { e.preventDefault(); create.mutate({ data: { ...form, percent: Number(form.percent) } }); }}>
      <div className="space-y-2"><Label htmlFor="affiliate-code">Kode afiliasi</Label><Input id="affiliate-code" required minLength={3} maxLength={32} pattern="[A-Za-z0-9_-]+" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} /></div>
      <div className="space-y-2"><Label htmlFor="affiliate-name">Nama afiliasi</Label><Input id="affiliate-name" required minLength={2} maxLength={150} value={form.affiliateName} onChange={(e) => setForm({ ...form, affiliateName: e.target.value })} /></div>
      <div className="space-y-2"><Label htmlFor="affiliate-percent">Diskon (%)</Label><Input id="affiliate-percent" type="number" required min={0.01} max={100} step={0.01} value={form.percent} onChange={(e) => setForm({ ...form, percent: e.target.value })} /></div>
      <Button type="submit" disabled={create.isPending}>{create.isPending ? "Menyimpan kode…" : "Buat kode afiliasi"}</Button>
    </form>
    {list.isPending ? <p className="mt-4">Memuat afiliasi…</p> : list.isError ? <p role="alert" className="mt-4 text-destructive">{list.error.message}</p> : <>
      <div className="mt-5 overflow-x-auto"><table className="w-full text-left text-sm"><thead><tr><th className="p-3">Kode afiliasi</th><th className="p-3">Nama</th><th className="p-3">Diskon</th><th className="p-3">Status</th><th className="p-3">Tindakan</th></tr></thead><tbody>{list.data.rows.map((code) => <tr key={code.id} className="border-t border-border"><td className="p-3 font-semibold">{code.code}</td><td className="p-3">{code.affiliate_name}</td><td className="p-3">{code.percent}%</td><td className="p-3">{code.active ? "Aktif" : "Nonaktif"}</td><td className="p-3"><Button type="button" variant="outline" size="sm" disabled={change.isPending} onClick={() => change.mutate({ data: { id: code.id, active: !code.active } })}>{code.active ? "Nonaktifkan" : "Aktifkan"}</Button></td></tr>)}</tbody></table>{list.data.count === 0 && <p className="py-4 text-muted-foreground">Belum ada kode afiliasi.</p>}</div>
      <div className="mt-3 flex items-center gap-3"><Button variant="outline" disabled={page === 0} onClick={() => setPage(page - 1)}>Sebelumnya</Button><span className="text-sm">Halaman {page + 1}</span><Button variant="outline" disabled={(page + 1) * 20 >= list.data.count} onClick={() => setPage(page + 1)}>Berikutnya</Button></div>
    </>}
  </section>;
}