import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { CostLine, Unit } from "./pricing";

export type Application = {
  id: string; code: string; user_id: string; installation_type: string; service_type: string;
  owner_name: string; old_register_no: string | null; has_nidi: boolean; has_iuptls: boolean;
  province: string; city: string; district: string; village: string; address: string;
  latitude: number | null; longitude: number | null; units: Unit[]; cost_breakdown: CostLine[];
  total: number; npwp: string | null; payment_status: string; payment_proof_path: string | null;
  inspection_date: string | null; stage: number; admin_note: string | null; certificate_path: string | null;
  created_at: string;
  nidi_number: string | null; discount_code: string | null; discount_percent: number; discount_amount: number;
};

export const myApplicationsQuery = () =>
  queryOptions({
    queryKey: ["applications", "mine"],
    queryFn: async () => {
      const { data: u } = await supabase.auth.getUser();
      const { data, error } = await supabase.from("applications").select("*").eq("user_id", u.user?.id ?? "").order("created_at", { ascending: false }).limit(200);
      if (error) throw error;
      return data as unknown as Application[];
    },
    refetchInterval: 15_000,
  });

export const applicationQuery = (id: string) =>
  queryOptions({
    queryKey: ["applications", id],
    queryFn: async () => {
      const { data, error } = await supabase.from("applications").select("*").eq("id", id).maybeSingle();
      if (error) throw error;
      return data as unknown as Application | null;
    },
    refetchInterval: 15_000,
  });

export const allApplicationsQuery = (status: string) =>
  queryOptions({
    queryKey: ["applications", "all", status],
    queryFn: async () => {
      let q = supabase.from("applications").select("*").order("created_at", { ascending: false }).limit(300);
      if (status !== "semua") q = q.eq("payment_status", status);
      const { data, error } = await q;
      if (error) throw error;
      return data as unknown as Application[];
    },
    refetchInterval: 20_000,
  });

export async function openPrivateFile(bucket: string, path: string) {
  const { data, error } = await supabase.storage.from(bucket).createSignedUrl(path, 300, bucket === "certificates" ? { download: "sertifikat-slo.pdf" } : undefined);
  if (error || !data) throw new Error("Berkas tidak dapat dibuka.");
  // Navigation preserves downloads after signing; an awaited popup is blocked on phones.
  window.location.assign(data.signedUrl);
}
