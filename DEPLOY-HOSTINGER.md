# Seluruh layanan SLO Online di VPS Hostinger

## Status

Pilihan pengguna: website, database, layanan akun, dan berkas di VPS Hostinger yang sama; RAM **8 GB atau lebih**, domain website **nalendra.co.id**. **Belum dipasang pada VPS pengguna.** Pada 1 Januari 2027, build target Node berhasil menghasilkan `.output/server/index.mjs`; beranda dan `/simulasi` dari hasil build menjawab HTTP 200 pada uji lokal. Ini belum membuktikan VPS, layanan data, atau penyimpanan tujuan sudah siap. Pratinjau tetap memakai Lovable Cloud; jangan mengganti koneksi atau menghapus data sumber selama persiapan.

Aplikasi memakai TanStack Start, autentikasi berbasis token, Data API, fungsi PostgreSQL, dan Storage API. PostgreSQL tunggal tidak menggantikan semuanya. Jalur yang sesuai dengan klien aplikasi adalah stack Supabase self-hosted resmi melalui Docker Compose di VPS pengguna. Ini layanan baru milik pengguna, bukan mengambil kunci rahasia dari Lovable Cloud.

Rujukan:
- https://supabase.com/docs/guides/self-hosting/docker
- https://docs.lovable.dev/tips-tricks/deployment-hosting-ownership

## 1. Periksa VPS dan domain

Dokumentasi stack resmi menyebut minimum RAM 4 GB, 2 core, SSD 40 GB; rekomendasi RAM 8 GB+, 4 core+, SSD 80 GB+. RAM pengguna sesuai rekomendasi, tetapi CPU, disk, sistem operasi, serta beban website/build belum diverifikasi.

Pengelola VPS dapat memeriksa kapasitas tanpa menampilkan rahasia:

```bash
cat /etc/os-release
free -h
nproc
df -h /
```

Siapkan Docker Engine dan Compose mengikuti dokumentasi resmi untuk sistem operasi VPS. Siapkan Git, Node.js yang didukung aplikasi, Bun, Nginx, dan PM2 atau systemd untuk website.

Website ditujukan ke `https://nalendra.co.id`. Usulan subdomain layanan data: `https://data.nalendra.co.id` — **belum dibuat, belum diperiksa ketersediaannya**. Periksa DNS lama sebelum membuat/mengganti record. Pertahankan MX, SPF, DKIM, dan DMARC yang dipakai email perusahaan. Jangan mengarahkan domain produksi sebelum uji tujuan selesai.

Jangan mengirim password SSH, private key, password database, atau kunci layanan di chat. Simpan rahasia deployment langsung di VPS di luar Git dengan izin baca terbatas.

## 2. Pasang layanan data persisten

Ikuti pemasangan manual pada dokumentasi Docker resmi di atas. Gunakan konfigurasi Compose resmi beserta berkas pendukungnya, bukan container PostgreSQL tunggal. Catat versi/commit yang dipasang. Jangan menyalin konfigurasi contoh yang masih memakai password atau kunci bawaan ke produksi.

Sebelum menyalakan layanan untuk produksi:
1. Ganti semua credential bawaan melalui prosedur resmi versi yang dipasang.
2. Konfigurasi alamat website, alamat publik layanan data, redirect akun, dan pengiriman email (SMTP).
3. Pertahankan volume database dan berkas pada disk persisten. Jangan menjalankan reset atau `docker compose down -v` pada layanan berisi data.
4. Publikasikan hanya pintu masuk HTTPS yang diperlukan. Jangan membuka PostgreSQL, pooler, atau panel pengelolaan ke internet; akses panel melalui SSH tunnel/VPN atau kontrol akses setara.
5. Periksa port yang diterbitkan Docker serta firewall Hostinger dan host. Jangan mengandalkan firewall host saja untuk menutup port container.
6. Konfigurasi Nginx/TLS untuk domain website dan layanan data, batas unggahan minimal sesuai kebutuhan bukti/PDF, dan header proxy mengikuti dokumentasi layanan.
7. Periksa layanan yang diperlukan sehat melalui `docker compose ps` sebelum memulihkan data.

## 3. Pindahkan akun, permohonan, dan berkas

Pemindahan belum dilakukan. Jangan menerima pengajuan produksi pada dua tujuan sekaligus.

1. Di Lovable buka **More → Database → Manage → Settings → Export data**, lalu ekspor Database. Ekspor mencakup struktur, data, dan akun beserta hash kata sandinya. Jangan mencoba mengekspor semua data melalui skrip aplikasi atau `pg_dump` dari sandbox.
2. Download berkas privat secara terpisah melalui **More → Storage**. Ekspor database tidak menyertakan isi berkas, rahasia, atau pengaturan provider login.
3. Cocokkan format ekspor dan versi PostgreSQL/auth dengan layanan tujuan. Uji pemulihan pada tujuan yang terisolasi; jangan menimpa schema auth/storage bawaan secara sembarang. Langkah import konkret bergantung pada format ekspor yang diterima.
4. Pertahankan UUID akun dan relasi kepemilikan. Periksa `profiles`, `user_roles`, `applications`, `affiliate_codes`, indeks, grant, RLS, trigger profil, fungsi `has_role`, serta trigger kuota inspeksi.
5. Pulihkan bucket **privat** `payment-proofs` dan `certificates`, aturan akses, serta berkas dengan path asli. Batas aplikasi: bukti 5 MB dan sertifikat 10 MB. Jangan menjadikan bucket publik untuk mengatasi kesalahan akses.
6. Verifikasi akun pemilik memiliki peran admin pada tujuan. Jangan menentukan admin dari metadata yang dapat diubah pengguna.
7. Jadwalkan jeda pengajuan saat ekspor terakhir/import akhir. Cocokkan jumlah akun, permohonan, kode, dan berkas sebelum mengarahkan website ke tujuan.

## 4. Hubungkan salinan aplikasi di VPS

Klien aplikasi sudah membaca variabel berikut. Nama variabel tetap dipertahankan; jangan mengedit berkas generated atau koneksi pratinjau Lovable.

| Variabel | Nilai dari layanan baru | Diperlukan saat |
| --- | --- | --- |
| `VITE_SUPABASE_URL` | URL HTTPS layanan data di VPS | Build browser |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Kunci publik; anon legacy bila versi tujuan memakainya | Build browser |
| `SUPABASE_URL` | URL layanan baru yang dapat diakses proses server | Runtime server |
| `SUPABASE_PUBLISHABLE_KEY` | Kunci publik yang sama dengan konfigurasi browser | Runtime server |
| `SUPABASE_SERVICE_ROLE_KEY` | Kunci service-role layanan baru milik pengguna | Runtime server saja |

Kunci service-role dan password database tidak boleh berada dalam `VITE_*`, aset publik, atau Git. Kunci publik bukan pengganti service-role; simpan pengajuan dan tindakan admin membutuhkan kunci server. Kunci server Lovable Cloud tidak tersedia untuk diambil pengguna dan tidak menjadi prasyarat jalur ini.

Repositori memiliki `.env` pratinjau Cloud. Di salinan VPS, pastikan environment deployment menunjuk ke layanan baru dan mengoverride nilai publik lama saat build. Mengganti environment saat runtime saja **tidak** mengganti URL yang sudah tertanam dalam bundle browser.

Templat yang tersedia di `deploy/hostinger/`:
- `app.env.example`: variabel website dan layanan data; salin ke `/etc/slo-online/app.env`, di luar folder kode/Git.
- `slo-online.service`: menjalankan `.output/server/index.mjs` sebagai pengguna `sloonline` dan memuat environment tersebut.
- `slo-online.nginx.conf`: reverse proxy website ke `127.0.0.1:3000` dan gateway layanan data ke `127.0.0.1:8000`; sesuaikan port bila instalasi layanan berbeda.

Setelah layanan data dibuat, salin `deploy/hostinger/app.env.example` ke `/etc/slo-online/app.env`, isi nilai asli langsung di VPS, lalu batasi aksesnya. Jangan menaruh file berisi rahasia di dalam salinan Git. Dari salinan kode di VPS:

```bash
sudo install -d -m 700 /etc/slo-online
sudo cp deploy/hostinger/app.env.example /etc/slo-online/app.env
# Edit /etc/slo-online/app.env secara lokal di VPS, kemudian:
sudo chmod 600 /etc/slo-online/app.env
set -a
. /etc/slo-online/app.env
set +a
bun install --frozen-lockfile
bun run build
test -f .output/server/index.mjs
```

`NITRO_PRESET=node-server` sudah ada pada templat environment. Build Lovable di sandbox sengaja mengabaikan variabel tersebut; perintah di atas ditujukan ke shell VPS biasa. Build Node dan lokasi entry telah diuji di sandbox dengan mode lingkungan Lovable dilepas, tetapi **belum diuji pada VPS pengguna**. Jika build gagal atau entry tidak ada, hentikan pemasangan dan periksa hasilnya; jangan menayangkan folder statis sebagai pengganti server aplikasi.

Setelah build berhasil, pasang proses website:

```bash
sudo useradd --system --home /opt/slo-online --shell /usr/sbin/nologin sloonline
sudo cp deploy/hostinger/slo-online.service /etc/systemd/system/slo-online.service
# Pastikan path pada ExecStart sama dengan hasil `which node` di VPS.
sudo systemctl daemon-reload
sudo systemctl enable --now slo-online
systemctl status slo-online --no-pager
```

Pastikan pengguna `sloonline` dapat membaca kode di `/opt/slo-online`. Bind website ke loopback, teruskan melalui Nginx, dan pastikan environment serta proses dimuat kembali setelah reboot. Jangan menaruh rahasia dalam argumen command yang terlihat pada daftar proses. Environment shell build tidak otomatis menjadi environment systemd saat restart; templat memakai `EnvironmentFile` untuk mengatasinya.

Setelah DNS `nalendra.co.id` dan `data.nalendra.co.id` benar-benar mengarah ke VPS, pasang templat Nginx, sesuaikan port gateway bila perlu, lalu jalankan `sudo nginx -t` sebelum reload. Aktifkan HTTPS dengan Certbot/Nginx setelah uji HTTP dan DNS berhasil. Jangan membuka PostgreSQL, pooler, atau panel pengelolaan ke internet.

## 5. Login, email, dan aset

- Konfigurasi SMTP untuk verifikasi email dan pemulihan password. Jangan mengaktifkan konfirmasi otomatis hanya untuk melewati kesalahan pengiriman.
- Daftarkan callback OAuth layanan baru pada konfigurasi Google milik pengguna. Login Google yang dikelola Lovable tidak otomatis pindah ke VPS.
- Daftarkan redirect website sesuai aplikasi: login kembali ke `/auth`, pemulihan ke `/reset-password`.
- Logo menggunakan salinan lokal `public/logo-handal.png` dan gambar hero dibundel bersama aplikasi. Build Node terakhir tidak memuat referensi `/__l5e/`; bila nanti menambah aset CDN baru, sediakan juga salinan yang dapat dilayani domain VPS.

## 6. Uji sebelum peluncuran

Lakukan pada domain VPS, bukan hanya pratinjau:

- Daftar, verifikasi email, masuk/keluar, reset password, dan login Google.
- Buat pengajuan; data tetap muncul setelah aplikasi direstart.
- Pemohon lain tidak dapat melihat pengajuan atau berkas milik orang lain.
- Unggah bukti, tolak/kirim ulang, dan verifikasi lunas dari admin.
- Jadwal hari kerja Asia/Jakarta, hanya setelah lunas, maksimal tiga pengajuan per hari saat permintaan bersamaan.
- Admin mengelola tahap, catatan, sertifikat privat, dan afiliasi; non-admin ditolak oleh server.
- Diskon dihitung ulang server dan sertifikat dapat diunduh pemiliknya.
- Restart container serta reboot VPS tidak menghilangkan data/berkas.
- Cadangkan database **dan** berkas persisten; simpan salinan terenkripsi di luar VPS dan uji pemulihan. Cadangan pada disk VPS yang sama tidak melindungi dari kehilangan VPS.

Jangan hapus Lovable Cloud sebelum pemindahan dan pengujian selesai. Jika tujuan gagal saat uji, jangan alihkan pengguna. Setelah tujuan menerima data produksi, rollback membutuhkan rekonsiliasi data baru; jangan langsung mengarahkan kembali ke sumber yang sudah tertinggal.
