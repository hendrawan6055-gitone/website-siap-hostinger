import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { TablesUpdate } from "@/integrations/supabase/types";
import { calculatePrice, DAILY_INSPECTION_QUOTA } from "./pricing";

const unitSchema = z.object({ capacity: z.number().positive(), qty: z.number().int().min(1).max(100) });

const createSchema = z.object({
  installationType: z.enum(["TM", "PLTD"]),
  serviceType: z.enum(["baru", "perpanjangan", "perubahan_daya"]),
  ownerName: z.string().trim().min(2).max(200),
  oldRegisterNo: z.string().trim().max(100).optional(),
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

async function admin() {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}

export const createApplication = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => createSchema.parse(d))
  .handler(async ({ data, context }) => {
    if (data.installationType === "PLTD" && data.serviceType === "perubahan_daya") {
      throw new Error("Perubahan daya hanya untuk SLO TM.");
    }
    if (data.serviceType !== "baru" && !data.oldRegisterNo) {
      throw new Error("No. Register SLO lama wajib diisi.");
    }
    const price = calculatePrice(data);
    if (!price.ok) throw new Error(price.error);
    const db = await admin();
    const { data: row, error } = await db
      .from("applications")
      .insert({
        user_id: context.userId,
        installation_type: data.installationType,
        service_type: data.serviceType,
        owner_name: data.ownerName,
        old_register_no: data.serviceType === "baru" ? null : (data.oldRegisterNo ?? null),
        has_nidi: data.hasNidi,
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

async function ownApp(userId: string, id: string) {
  const db = await admin();
  const { data } = await db.from("applications").select("*").eq("id", id).maybeSingle();
  if (!data || data.user_id !== userId) throw new Error("Permohonan tidak ditemukan.");
  return { db, app: data };
}

export const submitPaymentProof = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ id: z.string().uuid(), path: z.string().min(1) }).parse(d))
  .handler(async ({ data, context }) => {
    const { db, app } = await ownApp(context.userId, data.id);
    if (!data.path.startsWith(`${context.userId}/`)) throw new Error("Berkas tidak valid.");
    if (app.payment_status === "lunas") throw new Error("Pembayaran sudah lunas.");
    await db
      .from("applications")
      .update({ payment_proof_path: data.path, payment_status: "menunggu_verifikasi", updated_at: new Date().toISOString() })
      .eq("id", data.id);
    return { ok: true };
  });

export const getBookedCounts = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ from: z.string(), to: z.string() }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: rows } = await context.supabase.rpc("booked_inspection_counts", { _from: data.from, _to: data.to });
    return (rows ?? []).map((r) => ({ date: r.inspection_date, booked: Number(r.booked) }));
  });

export const chooseInspectionDate = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ id: z.string().uuid(), date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/) }).parse(d))
  .handler(async ({ data, context }) => {
    const { db, app } = await ownApp(context.userId, data.id);
    if (app.payment_status !== "lunas") throw new Error("Jadwal dapat dipilih setelah pembayaran terverifikasi.");
    const chosen = new Date(`${data.date}T00:00:00Z`);
    const minDate = new Date();
    minDate.setUTCHours(0, 0, 0, 0);
    minDate.setUTCDate(minDate.getUTCDate() + 3);
    if (chosen < minDate) throw new Error("Pilih tanggal minimal 3 hari dari sekarang.");
    const dow = chosen.getUTCDay();
    if (dow === 0 || dow === 6) throw new Error("Inspeksi hanya hari kerja.");
    const { count } = await db
      .from("applications")
      .select("id", { count: "exact", head: true })
      .eq("inspection_date", data.date)
      .neq("id", data.id);
    if ((count ?? 0) >= DAILY_INSPECTION_QUOTA) throw new Error("Kuota tanggal ini sudah penuh.");
    await db.from("applications").update({ inspection_date: data.date, updated_at: new Date().toISOString() }).eq("id", data.id);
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
    const db = await admin();
    const patch: TablesUpdate<"applications"> = { updated_at: new Date().toISOString() };
    if (data.paymentStatus) patch["payment_status"] = data.paymentStatus;
    if (data.stage !== undefined) patch["stage"] = data.stage;
    if (data.adminNote !== undefined) patch["admin_note"] = data.adminNote;
    if (data.certificatePath) {
      patch["certificate_path"] = data.certificatePath;
      patch["stage"] = 5;
    }
    const { error } = await db.from("applications").update(patch).eq("id", data.id);
    if (error) throw new Error("Gagal memperbarui.");
    return { ok: true };
  });
