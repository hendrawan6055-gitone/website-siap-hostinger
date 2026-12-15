CREATE OR REPLACE FUNCTION public.validate_inspection_schedule() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE booked_count integer;
BEGIN
  IF NEW.inspection_date IS NULL OR NEW.inspection_date IS NOT DISTINCT FROM OLD.inspection_date THEN RETURN NEW; END IF;
  IF NEW.payment_status <> 'lunas' THEN RAISE EXCEPTION 'Jadwal dapat dipilih setelah pembayaran terverifikasi.'; END IF;
  IF NEW.stage >= 2 THEN RAISE EXCEPTION 'Jadwal tidak dapat diubah setelah proses laporan dimulai.'; END IF;
  IF NEW.inspection_date < (now() AT TIME ZONE 'Asia/Jakarta')::date + 3 OR NEW.inspection_date > (now() AT TIME ZONE 'Asia/Jakarta')::date + 63 THEN RAISE EXCEPTION 'Pilih tanggal antara 3 sampai 63 hari dari sekarang.'; END IF;
  IF extract(isodow FROM NEW.inspection_date) IN (6,7) THEN RAISE EXCEPTION 'Inspeksi hanya hari kerja.'; END IF;
  PERFORM pg_advisory_xact_lock(hashtext('inspection_schedule'), NEW.inspection_date - DATE '2000-01-01');
  SELECT count(*) INTO booked_count FROM public.applications WHERE inspection_date=NEW.inspection_date AND id<>NEW.id;
  IF booked_count >= 3 THEN RAISE EXCEPTION 'Kuota tanggal ini sudah penuh.'; END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER protect_inspection_schedule BEFORE UPDATE OF inspection_date ON public.applications FOR EACH ROW EXECUTE FUNCTION public.validate_inspection_schedule();
REVOKE ALL ON FUNCTION public.validate_inspection_schedule() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.booked_inspection_counts(date,date) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.booked_inspection_counts(date,date) TO authenticated,service_role;