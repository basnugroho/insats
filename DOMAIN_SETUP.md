# Panduan Setup Custom Domain insats.xyz

Berikut adalah langkah-langkah untuk menghubungkan domain insats.xyz yang sudah Anda beli ke aplikasi yang di-deploy di Vercel:

## Langkah 1: Buka Vercel Dashboard

1. Login ke [Vercel Dashboard](https://vercel.com/dashboard)
2. Pilih project "insats" atau nama project Anda
3. Klik tab **"Settings"** di menu atas

## Langkah 2: Tambahkan Custom Domain

1. Di sidebar kiri, klik **"Domains"**
2. Klik tombol **"Add"** atau **"Add Domain"**
3. Masukkan domain Anda: `insats.xyz`
4. Klik **"Add"**

## Langkah 3: Konfigurasi DNS

Vercel akan memberikan instruksi untuk mengkonfigurasi DNS. Ada dua opsi:

### Opsi A: Nameservers (Recommended)

Jika Anda ingin Vercel mengelola DNS sepenuhnya:

1. Vercel akan memberikan nameservers seperti:
   - `ns1.vercel-dns.com`
   - `ns2.vercel-dns.com`

2. Login ke dashboard registrar domain Anda (tempat Anda membeli insats.xyz)
3. Cari pengaturan **"Nameservers"** atau **"DNS Settings"**
4. Ganti nameservers dengan yang diberikan Vercel
5. Simpan perubahan

### Opsi B: A Record (Alternative)

Jika Anda ingin tetap menggunakan DNS provider Anda:

1. Login ke dashboard DNS provider Anda
2. Tambahkan **A Record**:
   - Type: `A`
   - Name: `@` (untuk root domain)
   - Value: `76.76.21.21` (IP Vercel)
   - TTL: `3600` atau default

3. Tambahkan **CNAME Record** untuk www (opsional):
   - Type: `CNAME`
   - Name: `www`
   - Value: `cname.vercel-dns.com`
   - TTL: `3600` atau default

## Langkah 4: Verifikasi Domain

1. Kembali ke Vercel Dashboard
2. Tunggu beberapa menit (propagasi DNS bisa memakan waktu 5-48 jam)
3. Vercel akan otomatis memverifikasi domain
4. Setelah terverifikasi, Vercel akan otomatis mengaktifkan SSL certificate (HTTPS)

## Langkah 5: Set sebagai Primary Domain (Opsional)

1. Di halaman Domains di Vercel
2. Klik tombol **"..."** di sebelah domain insats.xyz
3. Pilih **"Set as Primary Domain"**
4. Ini akan membuat insats.xyz menjadi domain utama dan redirect dari domain lain

## Troubleshooting

### Domain tidak terverifikasi setelah 24 jam

1. Cek DNS propagation di [whatsmydns.net](https://www.whatsmydns.net/)
2. Pastikan A Record atau Nameservers sudah benar
3. Hapus cache DNS lokal:
   - Windows: `ipconfig /flushdns`
   - Mac: `sudo dscacheutil -flushcache`
   - Linux: `sudo systemd-resolve --flush-caches`

### SSL Certificate Error

1. Tunggu beberapa menit setelah domain terverifikasi
2. Vercel akan otomatis provision SSL certificate
3. Jika masih error, coba remove dan add domain lagi

## Kontak Support

Jika mengalami masalah, hubungi:
- Vercel Support: [vercel.com/support](https://vercel.com/support)
- Vercel Discord: [vercel.com/discord](https://vercel.com/discord)

## Catatan Penting

- Propagasi DNS bisa memakan waktu 5 menit hingga 48 jam
- Setelah domain aktif, aplikasi akan otomatis tersedia di https://insats.xyz
- SSL certificate (HTTPS) akan otomatis diaktifkan oleh Vercel
- Domain lama (*.vercel.app) akan tetap aktif dan bisa di-redirect ke domain baru
