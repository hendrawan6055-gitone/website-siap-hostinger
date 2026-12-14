# Portal SLO Online — PT. Nalendra Handal Solusindo

Website pengajuan Sertifikat Laik Operasi (SLO) untuk TM dan PLTD, berjalan di VPS Hostinger sebagai server Node.js.

## Halaman publik
- Beranda: penjelasan layanan SLO TM & PLTD, alur 4 tahap pengajuan dan 5 tahap pemantauan, keunggulan keamanan, ajakan "Ajukan SLO".
- Simulasi Biaya: pilih jenis (TM/PLTD), Baru/Perpanjangan, kapasitas, jumlah unit, NIDI, IUPTLS/Wajib Lapor, lokasi → total biaya otomatis sesuai Tabel Harga dari Excel.
- Tentang & Kontak (WhatsApp).

## Pengajuan (setelah daftar/masuk)
1. Pendaftaran: nama, email (verifikasi), nomor WhatsApp.
2. Permohonan dengan input unit dinamis (tambah unit):
   - PLTD: atas nama, kapasitas kW × unit, provinsi/kab-kota, IUPTLS/Wajib Lapor (≤500 kW WL, ≥500 kW IUPTLS), NIDI, alamat lengkap, titik lokasi di peta.
   - TM: atas nama, kapasitas VA × unit, jenis (Baru/Perpanjangan/Perubahan Daya), No. Register SLO lama, NIDI, alamat, titik peta.
   - Satu lokasi per permohonan.
3. Pembayaran: rincian biaya SLO + NIDI + IUPTLS + transport + pajak (NPWP opsional), unggah bukti transfer, status dikonfirmasi admin.
4. Penjadwalan: kalender pilih tanggal inspeksi (gaya e-paspor, kuota per hari).

## Dasbor konsumen
- Status real-time 5 tahap: Evaluasi Dokumen → Laporan → Registrasi → Penerbitan → Terbit Sertifikat.
- Cetak tiket inspeksi, unduh sertifikat PDF.

## Dasbor admin
- Daftar permohonan, verifikasi pembayaran, ubah tahap, atur kuota jadwal, unggah sertifikat PDF, kelola tabel harga.

## Desain
Biru korporat sesuai cetak biru, aksen oranye/kuning, ikon ilustratif, bahasa Indonesia.

## Technical details
- TanStack Start (React + Tailwind) dibangun sebagai server Node; panduan deploy VPS (Node, PM2, Nginx, SSL) disertakan. Cloudflare WAF dipasang di depan domain.
- Lovable Cloud: akun & verifikasi email, database (permohonan, unit, pembayaran, jadwal, tahap, tabel harga), storage untuk dokumen/sertifikat, peran admin.
- Kalkulasi tarif di server dari tabel harga di database (diisi dari Excel); unit test untuk aturan tarif.
- Peta: Leaflet/OpenStreetMap (tanpa API key); bisa diganti Google Maps.
- Tiket inspeksi dicetak sebagai PDF di browser.

## Catatan
- Pembayaran awal via transfer + konfirmasi admin; gateway (Midtrans/Xendit) bisa ditambah kemudian.
- OTP WhatsApp butuh layanan pihak ketiga — tahap awal pakai verifikasi email.
