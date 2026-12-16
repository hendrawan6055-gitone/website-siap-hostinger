# Deploy SLO Online ke VPS Hostinger

Aplikasi memakai TanStack Start dan dapat ditargetkan ke server Node.js untuk VPS. **Panduan ini belum diuji pada VPS Hostinger dan belum merupakan pemasangan siap produksi.**

## Prasyarat penting
- Preview saat ini memakai Lovable Cloud untuk akun, permohonan, dan berkas.
- Penyimpanan permohonan serta tindakan admin memerlukan `SUPABASE_SERVICE_ROLE_KEY` di server. Kunci tersebut tidak tersedia untuk diambil dari Lovable Cloud.
- Untuk tetap memakai VPS Hostinger, siapkan layanan data milik sendiri terlebih dahulu, lalu sambungkan akun, tabel, aturan akses, dan penyimpanan berkas ke layanan tersebut. Jangan membuka akses tabel sebagai pengganti kunci server.
- Jangan menganggap formulir berfungsi penuh di VPS hanya karena halaman tampil. Uji pengajuan, unggahan, admin, jadwal, dan unduhan setelah layanan data terhubung.
- Logo saat ini memakai alamat aset Lovable dengan awalan `/__l5e/`; pastikan aset dapat diakses dari domain VPS sebelum peluncuran.

## 1. Siapkan VPS (Ubuntu 22.04/24.04)
```bash
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs nginx git
sudo npm i -g bun pm2
```

## 2. Ambil kode & build
```bash
git clone <repo-anda> slo-online && cd slo-online
bun install
NITRO_PRESET=node-server bun run build
```
Siapkan konfigurasi publik layanan data tujuan di `.env`. Simpan konfigurasi rahasia server hanya di VPS, bukan di repositori. Jangan memakai kunci publik sebagai pengganti kunci rahasia.

## 3. Jalankan dengan PM2
```bash
PORT=3000 \
SUPABASE_URL="$(grep VITE_SUPABASE_URL .env | cut -d= -f2 | tr -d '"')" \
SUPABASE_PUBLISHABLE_KEY="$(grep VITE_SUPABASE_PUBLISHABLE_KEY .env | cut -d= -f2 | tr -d '"')" \
pm2 start .output/server/index.mjs --name slo-online
pm2 save && pm2 startup
```
Contoh PM2 di atas belum menyertakan kunci server layanan data milik Anda sendiri. Jangan jalankan sebagai produksi sebelum konfigurasi tersebut lengkap. Hasil Node.js dan lokasi `.output/server/index.mjs` harus diverifikasi sesudah proses build pada VPS; target Lovable di lingkungan editor tetap berbeda.

## 4. Nginx + SSL
```nginx
server {
  server_name slo.domainanda.co.id;
  location / { proxy_pass http://127.0.0.1:3000; proxy_set_header Host $host; proxy_set_header X-Forwarded-Proto $scheme; }
}
```
```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d slo.domainanda.co.id
```

## 5. Cloudflare (WAF & anti-bot)
Arahkan DNS domain ke Cloudflare (proxy aktif), aktifkan WAF Managed Rules dan Bot Fight Mode.

## 6. Login Google & email
Tambahkan domain VPS sebagai alamat situs dan alamat kembali pada pengaturan akun layanan data tujuan. Login Google yang saat ini dikelola Lovable perlu disesuaikan dan diuji untuk layanan data tujuan. Verifikasi email, atur ulang kata sandi, dan login Google belum diperiksa pada domain VPS.
