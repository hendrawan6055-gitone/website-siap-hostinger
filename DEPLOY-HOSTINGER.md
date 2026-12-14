# Deploy SLO Online ke VPS Hostinger

Aplikasi ini adalah server Node.js (TanStack Start). Database, login, dan penyimpanan berkas tetap berjalan di Lovable Cloud, jadi VPS hanya menjalankan web server.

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
File `.env` (sudah ada di repo) berisi alamat backend dan kunci publik.

## 3. Jalankan dengan PM2
```bash
PORT=3000 \
SUPABASE_URL="$(grep VITE_SUPABASE_URL .env | cut -d= -f2 | tr -d '"')" \
SUPABASE_PUBLISHABLE_KEY="$(grep VITE_SUPABASE_PUBLISHABLE_KEY .env | cut -d= -f2 | tr -d '"')" \
pm2 start .output/server/index.mjs --name slo-online
pm2 save && pm2 startup
```
Server membutuhkan juga `SUPABASE_SERVICE_ROLE_KEY` untuk menyimpan permohonan. Kunci ini tidak tersedia di Lovable Cloud; bila ingin self-host penuh, gunakan hosting bawaan Lovable (Publish) atau hubungkan proyek Supabase sendiri.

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
Tambahkan domain baru di pengaturan Auth (Site URL / Redirect URL) agar tautan verifikasi email dan login Google kembali ke domain Anda.
