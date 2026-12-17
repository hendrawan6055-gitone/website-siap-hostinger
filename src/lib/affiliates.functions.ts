import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const codeSchema = z.string().trim().toUpperCase().min(3).max(32).regex(/^[A-Z0-9_-]+$/);

// Public lookup returns only the discount of the exact code, never affiliate identities.
export const checkAffiliateCode = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ code: codeSchema }).parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: code, error } = await supabaseAdmin.from("affiliate_codes").select("code,percent").eq("code", data.code).eq("active", true).maybeSingle();
    if (error) throw new Error("Kode belum dapat diperiksa. Coba lagi.");
    return code ? { code: code.code, percent: Number(code.percent) } : null;
  });

export const saveAffiliateCode = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ code: codeSchema, affiliateName: z.string().trim().min(2).max(150), percent: z.number().positive().max(100) }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: admin, error: roleError } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (roleError || !admin) throw new Error("Akses khusus admin.");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("affiliate_codes").insert({ code: data.code, affiliate_name: data.affiliateName, percent: data.percent });
    if (error) throw new Error(error.code === "23505" ? "Kode sudah digunakan. Pilih kode lain." : "Kode belum tersimpan.");
    return { ok: true };
  });

export const toggleAffiliateCode = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ id: z.string().uuid(), active: z.boolean() }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: admin, error: roleError } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (roleError || !admin) throw new Error("Akses khusus admin.");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: row, error } = await supabaseAdmin.from("affiliate_codes").update({ active: data.active }).eq("id", data.id).select("id").maybeSingle();
    if (error || !row) throw new Error("Kode belum diperbarui.");
    return { ok: true };
  });