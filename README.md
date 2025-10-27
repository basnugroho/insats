# 🪙 InSats - Bitcoin Price Scanner

[![Deployed on Vercel](https://img.shields.io/badge/Deployed%20on-Vercel-black?style=for-the-badge&logo=vercel)](https://insats.vercel.app)
[![Built with v0](https://img.shields.io/badge/Built%20with-v0.app-black?style=for-the-badge)](https://v0.app/chat/projects/N5xM314UX4F)
[![Open Source](https://img.shields.io/badge/Open-Source-orange?style=for-the-badge&logo=github)](https://github.com/basnugroho/insats)

**InSats** adalah aplikasi mobile-first yang membantu Anda memahami nilai barang dalam satuan Bitcoin (Satoshis). Ambil foto produk, deteksi harga otomatis dengan OCR, dan lihat berapa Sats yang dibutuhkan untuk membeli barang tersebut!

> 💡 **Filosofi**: Kamu gak harus punya 1 bitcoin penuh untuk memulai. 1 bitcoin = 100 juta sats (satoshis)

## ✨ Fitur Utama

### 📸 Deteksi Harga Otomatis
- **Camera Capture**: Ambil foto produk langsung dari kamera
- **Upload Foto**: Upload foto produk dari galeri
- **OCR Technology**: Deteksi harga otomatis menggunakan Tesseract.js
- **Geolocation**: Deteksi lokasi otomatis untuk konteks harga

### 💰 Konversi Real-time
- **BTC Rate Card**: Lihat rate Bitcoin terkini dalam IDR dan USD
- **Kalkulator Konversi**: Konversi antara IDR dan Satoshis
- **Persentase Perubahan**: Tracking perubahan harga 24 jam
- **Format Integer**: Hasil konversi dalam format yang mudah dibaca

### 📊 Data Management
- **Simpan Data**: Simpan hasil scan produk dengan foto dan lokasi
- **Pagination**: Navigasi data tersimpan dengan pagination yang rapi
- **Download**: Export data sebagai gambar untuk dibagikan
- **Hapus Data**: Kelola data tersimpan dengan mudah

### ⚙️ Pengaturan
- **Kategori Produk**: Kelola kategori produk custom (bisa tambah/hapus semua)
- **Kebijakan Privasi**: Informasi lengkap tentang privasi dan keamanan data
- **Tentang Aplikasi**: Informasi versi dan open source project
- **iOS-style UI**: Interface yang familiar dan mudah digunakan

## 🛠️ Teknologi yang Digunakan

### Frontend Framework
- **Next.js 16.0.0** - React framework dengan App Router
- **React 19.2.0** - UI library terbaru
- **TypeScript 5** - Type-safe development

### UI Components & Styling
- **Tailwind CSS 4.1.9** - Utility-first CSS framework
- **shadcn/ui** - High-quality React components
- **Radix UI** - Accessible component primitives
- **Lucide React** - Beautiful icon library
- **Recharts** - Charting library untuk visualisasi data

### Core Features
- **Tesseract.js 6.0.1** - OCR untuk deteksi harga dari foto
- **Axios** - HTTP client untuk API calls
- **modern-screenshot** - Screenshot dan export functionality
- **next-themes** - Dark mode support (coming soon)

### Development Tools
- **pnpm** - Fast, disk space efficient package manager
- **ESLint** - Code linting
- **PostCSS** - CSS processing

## 🚀 Getting Started

### Prerequisites

Pastikan Anda sudah menginstall:
- **Node.js** 18.x atau lebih tinggi
- **pnpm** (recommended) atau npm/yarn

\`\`\`bash
# Install pnpm jika belum ada
npm install -g pnpm
\`\`\`

### Installation

1. **Clone repository**
\`\`\`bash
git clone https://github.com/basnugroho/insats.git
cd insats
\`\`\`

2. **Install dependencies**
\`\`\`bash
pnpm install
\`\`\`

3. **Setup environment variables** (optional)

Buat file `.env.local` di root directory jika ingin menggunakan API keys custom:

\`\`\`env
# Optional: Custom API endpoints
NEXT_PUBLIC_COINGECKO_API_URL=https://api.coingecko.com/api/v3
\`\`\`

### Running Locally

1. **Development mode**
\`\`\`bash
pnpm dev
\`\`\`

Aplikasi akan berjalan di [http://localhost:3000](http://localhost:3000)

2. **Production build**
\`\`\`bash
pnpm build
pnpm start
\`\`\`

3. **Linting**
\`\`\`bash
pnpm lint
\`\`\`

## 📱 Cara Menggunakan

1. **Beranda**: Lihat rate Bitcoin terkini dan gunakan kalkulator konversi
2. **Upload**: Upload foto produk dari galeri untuk deteksi harga
3. **Camera**: Ambil foto produk langsung untuk deteksi harga otomatis
4. **Data**: Lihat dan kelola semua data produk yang tersimpan
5. **Pengaturan**: Atur kategori produk dan lihat informasi aplikasi

## 🔒 Kebijakan Privasi

### Penyimpanan Data
- **Local Storage**: Semua data disimpan di browser Anda (localStorage)
- **Tidak Ada Server**: Tidak ada data yang dikirim ke server eksternal
- **Foto Produk**: Disimpan sebagai base64 di browser Anda
- **Geolokasi**: Hanya digunakan untuk konteks, tidak disimpan permanen

### Keamanan
- **Client-Side Only**: Semua processing dilakukan di browser
- **No Tracking**: Tidak ada analytics atau tracking pihak ketiga
- **Open Source**: Kode terbuka untuk audit keamanan

### API External
- **CoinGecko API**: Digunakan untuk mendapatkan rate Bitcoin real-time
- **Fallback Data**: Jika API gagal, menggunakan data estimasi lokal
- **No Personal Data**: Tidak ada data pribadi yang dikirim ke API

### Hak Anda
- **Hapus Data**: Anda bisa menghapus semua data kapan saja
- **Export Data**: Download data Anda sebagai gambar
- **Kontrol Penuh**: Anda memiliki kontrol penuh atas data Anda

## 🤝 Contributing

Kami sangat terbuka untuk kontribusi! InSats adalah **open source project** yang dikembangkan untuk komunitas.

### Cara Berkontribusi

1. **Fork repository** ini
2. **Create feature branch**: `git checkout -b feature/AmazingFeature`
3. **Commit changes**: `git commit -m 'Add some AmazingFeature'`
4. **Push to branch**: `git push origin feature/AmazingFeature`
5. **Open Pull Request**

### Area Kontribusi

- 🐛 **Bug Fixes**: Laporkan atau perbaiki bug
- ✨ **New Features**: Tambahkan fitur baru
- 📝 **Documentation**: Perbaiki atau tambahkan dokumentasi
- 🎨 **UI/UX**: Improve design dan user experience
- 🌐 **Localization**: Tambahkan dukungan bahasa lain
- ⚡ **Performance**: Optimasi performa aplikasi

### Development Guidelines

- Gunakan TypeScript untuk type safety
- Follow existing code style and conventions
- Tambahkan comments untuk logic yang kompleks
- Test fitur baru sebelum submit PR
- Update README jika menambahkan fitur baru

## 📄 License

Open Source Project - Bebas digunakan, dimodifikasi, dan didistribusikan.

## 🔗 Links

- **Live Demo**: [https://insats.vercel.app](https://insats.vercel.app)
- **GitHub Repository**: [https://github.com/basnugroho/insats](https://github.com/basnugroho/insats)
- **v0.app Project**: [https://v0.app/chat/projects/N5xM314UX4F](https://v0.app/chat/projects/N5xM314UX4F)

## 👨‍💻 Author

**Bas Nugroho**
- GitHub: [@basnugroho](https://github.com/basnugroho)

## 🙏 Acknowledgments

- Built with [v0.app](https://v0.app) - AI-powered development
- Bitcoin price data from [CoinGecko API](https://www.coingecko.com)
- OCR powered by [Tesseract.js](https://tesseract.projectnaptha.com/)
- UI components from [shadcn/ui](https://ui.shadcn.com)

---

<div align="center">

**⭐ Star this repo if you find it useful!**

Made with ❤️ for the Bitcoin community

</div>
