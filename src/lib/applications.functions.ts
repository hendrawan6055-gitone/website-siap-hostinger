import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { TablesUpdate } from "@/integrations/supabase/types";
import { applyDiscount, calculatePrice, documentError, DAILY_INSPECTION_QUOTA } from "./pricing";
import { inspectionDateError, validProofPath } from "./application-rules";

const unitSchema = z.object({ capacity: z.number().positive(), qty: z.number().int().min(1).max(100) });

const createSchema = z.object({
  installationType: z.enum(["TM", "PLTD"]),
  serviceType: z.enum(["baru", "perpanjangan", "perubahan_daya"]),
  ownerName: z.string().trim().min(2).max(200),
  oldRegisterNo: z.string().trim().max(100).optional(),
  nidiNumber: z.string().trim().max(100).optional(),
  discountCode: z.string().trim().toUpperCase().max(32).optional(),
  hasNidi: z.boolean(),
  hasIuptls: z.boolean(),
  province: z.string().min(1),
  city: z.string().min(1),
  district: z.string().trim().min(1).max(100),
  village: z.string().trim().min(1).max(100),
  address: z.string().trim().min(5).max(500),
  latitude: z.number().min(-90).max(90).nullable(),
  longitude: z.number().min(-180).max(180).nullable(),
  npwp: z.string().trim().max(30).optional(),
  units: z.array(unitSchema).min(1).max(50),
});

export const createApplication = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => createSchema.parse(d))
  .handler(async ({ data, context }) => {
    if (data.installationType === "PLTD" && data.serviceType === "perubahan_daya") {
      throw new Error("Perubahan daya hanya untuk SLO TM.");
    }
    const priceInput = { ...data, oldRegisterNo: data.oldRegisterNo ?? "", nidiNumber: data.nidiNumber ?? "", discountCode: data.discountCode ?? "" };
    const invalid = documentError(priceInput);
    if (invalid) throw new Error(invalid);
    let price = calculatePrice(priceInput);
    if (!price.ok) throw new Error(price.error);
    const { supabaseAdmin: db } = await import("@/integrations/supabase/client.server");
    let discountPercent = 0;
    let discountAmount = 0;
    if (data.discountCode) {
      const { data: code, error } = await db.from("affiliate_codes").select("code,percent").eq("code", data.discountCode).eq("active", true).maybeSingle();
      if (error) throw new Error("Diskon belum dapat diperiksa. Coba lagi.");
      if (!code) throw new Error("Kode diskon tidak valid atau sudah nonaktif.");
      discountPercent = Number(code.percent);
      const discounted = applyDiscount(price, code.code, discountPercent);
      price = discounted;
      discountAmount = discounted.discountAmount;
    }
    const { data: row, error } = await db
      .from("applications")
      .insert({
        user_id: context.userId,
        installation_type: data.installationType,
        service_type: data.serviceType,
        owner_name: data.ownerName,
        old_register_no: data.serviceType === "baru" ? null : (data.oldRegisterNo ?? null),
        has_nidi: data.hasNidi,
        nidi_number: data.hasNidi ? (data.nidiNumber ?? null) : null,
        discount_code: data.discountCode || null,
        discount_percent: discountPercent,
        discount_amount: discountAmount,
        has_iuptls: data.installationType === "PLTD" ? data.hasIuptls : false,
        province: data.province,
        city: data.city,
        district: data.district,
        village: data.village,
        address: data.address,
        latitude: data.latitude,
        longitude: data.longitude,
        npwp: data.npwp || null,
        units: data.units,
        cost_breakdown: price.lines,
        total: price.total,
      })
      .select("id")
      .single();
    if (error) {
      console.error(error);
      throw new Error("Gagal menyimpan permohonan.");
    }
    return { id: row.id };
  });

async function ownApp(db: import("@supabase/supabase-js").SupabaseClient<import("@/integrations/supabase/types").Database>, userId: string, id: string) {
  const { data } = await db.from("applications").select("*").eq("id", id).maybeSingle();
  if (!data || data.user_id !== userId) throw new Error("Permohonan tidak ditemukan.");
  return data;
}

export const submitPaymentProof = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ id: z.string().uuid(), path: z.string().min(1) }).parse(d))
  .handler(async ({ data, context }) => {
    const app = await ownApp(context.supabase, context.userId, data.id);
    if (!validProofPath(data.path, context.userId, data.id)) throw new Error("Berkas tidak valid.");
    if (app.payment_status === "lunas") throw new Error("Pembayaran sudah lunas.");
    const { error: fileError } = await context.supabase.storage.from("payment-proofs").info(data.path);
    if (fileError) throw new Error("Bukti transfer belum tersedia. Unggah ulang berkas.");
    const { supabaseAdmin: db } = await import("@/integrations/supabase/client.server");
    const { data: saved, error } = await db
      .from("applications")
      .update({ payment_proof_path: data.path, payment_status: "menunggu_verifikasi", updated_at: new Date().toISOString() })
      .eq("id", data.id).neq("payment_status", "lunas").select("id").maybeSingle();
    if (error || !saved) throw new Error("Bukti pembayaran belum tersimpan. Coba lagi.");
    return { ok: true };
  });

export const getBookedCounts = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ from: z.string(), to: z.string() }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: rows, error } = await context.supabase.rpc("booked_inspection_counts", { _from: data.from, _to: data.to });
    if (error) throw new Error("Kuota jadwal belum dapat dimuat.");
    return (rows ?? []).map((r) => ({ date: r.inspection_date, booked: Number(r.booked) }));
  });

export const chooseInspectionDate = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ id: z.string().uuid(), date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/) }).parse(d))
  .handler(async ({ data, context }) => {
    const app = await ownApp(context.supabase, context.userId, data.id);
    const dateError = inspectionDateError(data.date, app.payment_status, app.stage);
    if (dateError) throw new Error(dateError);
    const { supabaseAdmin: db } = await import("@/integrations/supabase/client.server");
    const { count, error: countError } = await db
      .from("applications")
      .select("id", { count: "exact", head: true })
      .eq("inspection_date", data.date)
      .neq("id", data.id);
    if ((count ?? 0) >= DAILY_INSPECTION_QUOTA) throw new Error("Kuota tanggal ini sudah penuh.");
    if (countError) throw new Error("Kuota jadwal belum dapat diperiksa.");
    const { data: saved, error } = await db.from("applications").update({ inspection_date: data.date, updated_at: new Date().toISOString() }).eq("id", data.id).eq("payment_status", "lunas").lt("stage", 2).select("id").maybeSingle();
    if (error || !saved) throw new Error(error?.message.includes("Kuota tanggal") ? "Kuota tanggal ini sudah penuh." : "Jadwal belum tersimpan. Muat ulang dan coba lagi.");
    return { ok: true };
  });

export const adminUpdateApplication = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) =>
    z
      .object({
        id: z.string().uuid(),
        paymentStatus: z.enum(["belum_bayar", "menunggu_verifikasi", "lunas", "ditolak"]).optional(),
        stage: z.number().int().min(0).max(5).optional(),
        adminNote: z.string().max(1000).optional(),
        certificatePath: z.string().min(1).optional(),
      })
      .parse(d),
  )
  .handler(async ({ data, context }) => {
    const { data: isAdmin } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (!isAdmin) throw new Error("Akses khusus admin.");
    const { supabaseAdmin: db } = await import("@/integrations/supabase/client.server");
    const { data: app } = await db.from("applications").select("user_id").eq("id", data.id).maybeSingle();
    if (!app) throw new Error("Permohonan tidak ditemukan.");
    const patch: TablesUpdate<"applications"> = { updated_at: new Date().toISOString() };
    if (data.paymentStatus) patch["payment_status"] = data.paymentStatus;
    if (data.stage !== undefined) patch["stage"] = data.stage;
    if (data.adminNote !== undefined) patch["admin_note"] = data.adminNote;
    if (data.certificatePath) {
      if (data.certificatePath !== `${app.user_id}/${data.id}.pdf`) throw new Error("Berkas sertifikat tidak valid.");
      const { error: fileError } = await db.storage.from("certificates").info(data.certificatePath);
      if (fileError) throw new Error("Sertifikat belum tersedia. Unggah ulang berkas.");
      patch["certificate_path"] = data.certificatePath;
      patch["stage"] = 5;
    }
    const { error } = await db.from("applications").update(patch).eq("id", data.id);
    if (error) throw new Error("Gagal memperbarui.");
    return { ok: true };
  });
