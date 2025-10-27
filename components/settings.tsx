"use client"

import { useState } from "react"
import { ArrowLeft, Info, Bitcoin, ChevronRight, Tag, Trash2, Plus, Shield, Github } from "lucide-react"
import { getCategories, addCategory, deleteCategory } from "@/lib/storage"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

interface SettingsProps {
  onBack: () => void
}

export default function Settings({ onBack }: SettingsProps) {
  const [categories, setCategories] = useState(getCategories())
  const [showAbout, setShowAbout] = useState(false)
  const [showCategories, setShowCategories] = useState(false)
  const [showPrivacy, setShowPrivacy] = useState(false)
  const [newCategory, setNewCategory] = useState("")

  const handleAddCategory = () => {
    if (newCategory.trim()) {
      addCategory(newCategory.trim())
      setCategories(getCategories())
      setNewCategory("")
    }
  }

  const handleDeleteCategory = (category: string) => {
    if (confirm(`Hapus kategori "${category}"?`)) {
      deleteCategory(category)
      setCategories(getCategories())
    }
  }

  if (showPrivacy) {
    return (
      <div className="space-y-4 pb-32">
        <div className="h-[102px] flex items-center px-6 -mx-4 mb-4 bg-gradient-to-b from-orange-500/5 to-transparent">
          <button
            onClick={() => setShowPrivacy(false)}
            className="flex items-center gap-3 text-slate-300 hover:text-orange-400 transition-colors"
          >
            <ArrowLeft className="w-6 h-6" />
            <span className="text-lg font-semibold">Kebijakan Privasi</span>
          </button>
        </div>

        <div className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 backdrop-blur-sm border border-primary/20 rounded-3xl p-6 space-y-6">
          <h2 className="text-2xl font-bold text-white">Kebijakan Privasi</h2>

          <div className="space-y-4 text-sm text-slate-300">
            <div>
              <h3 className="font-semibold text-white mb-2">Pengumpulan Data</h3>
              <p>
                InSats tidak mengumpulkan atau mengirim data pribadi Anda ke server eksternal. Semua data disimpan
                secara lokal di perangkat Anda menggunakan localStorage browser.
              </p>
            </div>

            <div>
              <h3 className="font-semibold text-white mb-2">Penyimpanan Data</h3>
              <p>
                Data yang Anda simpan (foto barang, harga, kategori) tersimpan hanya di perangkat Anda. Kami tidak
                memiliki akses ke data tersebut.
              </p>
            </div>

            <div>
              <h3 className="font-semibold text-white mb-2">Penggunaan API</h3>
              <p>
                Aplikasi ini menggunakan API publik CoinGecko untuk mendapatkan harga Bitcoin terkini. Tidak ada data
                pribadi yang dikirim ke layanan tersebut.
              </p>
            </div>

            <div>
              <h3 className="font-semibold text-white mb-2">Keamanan</h3>
              <p>
                Karena semua data disimpan secara lokal, keamanan data Anda bergantung pada keamanan perangkat Anda.
                Pastikan perangkat Anda terlindungi dengan baik.
              </p>
            </div>

            <div>
              <h3 className="font-semibold text-white mb-2">Perubahan Kebijakan</h3>
              <p>
                Kami dapat memperbarui kebijakan privasi ini dari waktu ke waktu. Perubahan akan diumumkan melalui
                aplikasi atau repository GitHub kami.
              </p>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-700/50 text-center">
            <p className="text-xs text-slate-500">Terakhir diperbarui: 27 Oktober 2025</p>
          </div>
        </div>
      </div>
    )
  }

  if (showAbout) {
    return (
      <div className="space-y-4 pb-32">
        <div className="h-[102px] flex items-center px-6 -mx-4 mb-4 bg-gradient-to-b from-orange-500/5 to-transparent">
          <button
            onClick={() => setShowAbout(false)}
            className="flex items-center gap-3 text-slate-300 hover:text-orange-400 transition-colors"
          >
            <ArrowLeft className="w-6 h-6" />
            <span className="text-lg font-semibold">Tentang</span>
          </button>
        </div>

        <div className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 backdrop-blur-sm border border-primary/20 rounded-3xl p-6 space-y-6">
          <div className="flex flex-col items-center gap-3">
            <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center shadow-lg shadow-primary/30">
              <Bitcoin className="w-10 h-10 text-primary-foreground" strokeWidth={2.5} />
            </div>
            <h2 className="text-2xl font-bold bg-gradient-to-r from-primary via-orange-400 to-primary bg-clip-text text-transparent">
              InSats
            </h2>
            <p className="text-sm text-slate-400 text-center">Konversi harga barang ke satoshi</p>
          </div>

          <div className="space-y-3 text-sm text-slate-300">
            <p>
              InSats adalah aplikasi yang membantu Anda mengkonversi harga barang dalam Rupiah ke satoshi (sats), unit
              terkecil dari Bitcoin.
            </p>
            <p>
              Dengan InSats, Anda dapat memahami nilai barang dalam perspektif Bitcoin dan melihat prediksi harga di
              masa depan berdasarkan data historis.
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-white">Fitur:</h3>
            <ul className="space-y-2 text-sm text-slate-300">
              <li className="flex items-start gap-2">
                <span className="text-primary mt-0.5">•</span>
                <span>Scan foto barang untuk deteksi harga otomatis</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-primary mt-0.5">•</span>
                <span>Upload foto barang dari galeri</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-primary mt-0.5">•</span>
                <span>Simpan dan kelola data barang</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-primary mt-0.5">•</span>
                <span>Kalkulator konversi multi-currency</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-primary mt-0.5">•</span>
                <span>Prediksi harga berdasarkan diskon historis Bitcoin</span>
              </li>
            </ul>
          </div>

          <div className="pt-4 border-t border-slate-700/50 text-center space-y-3">
            <p className="text-xs text-slate-500">Version 1.0.0</p>
            <p className="text-xs text-slate-500">Open Source Project</p>
          </div>
        </div>
      </div>
    )
  }

  if (showCategories) {
    return (
      <div className="space-y-4 pb-32">
        <div className="h-[102px] flex items-center px-6 -mx-4 mb-4 bg-gradient-to-b from-orange-500/5 to-transparent">
          <button
            onClick={() => setShowCategories(false)}
            className="flex items-center gap-3 text-slate-300 hover:text-orange-400 transition-colors"
          >
            <ArrowLeft className="w-6 h-6" />
            <span className="text-lg font-semibold">Kelola Kategori</span>
          </button>
        </div>

        <div className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 backdrop-blur-sm border border-primary/20 rounded-3xl p-6">
          <div className="space-y-6">
            <div>
              <Label htmlFor="newCategory" className="text-slate-200 mb-2 block">
                Tambah Kategori Baru
              </Label>
              <div className="flex gap-2">
                <Input
                  id="newCategory"
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  placeholder="Nama kategori"
                  onKeyPress={(e) => e.key === "Enter" && handleAddCategory()}
                  className="bg-slate-700/50 border-slate-600 text-white placeholder:text-slate-400"
                />
                <Button onClick={handleAddCategory} size="icon" className="bg-primary hover:bg-primary/90">
                  <Plus size={20} />
                </Button>
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-slate-200">Daftar Kategori</Label>
              <div className="border border-slate-700 rounded-lg divide-y divide-slate-700 bg-slate-800/30">
                {categories.length === 0 ? (
                  <div className="p-4 text-center text-slate-400 text-sm">Belum ada kategori</div>
                ) : (
                  categories.map((category) => (
                    <div key={category} className="flex items-center justify-between p-3">
                      <span className="text-white">{category}</span>
                      <Button
                        onClick={() => handleDeleteCategory(category)}
                        variant="ghost"
                        size="icon"
                        className="text-red-400 hover:text-red-300 hover:bg-red-900/20"
                      >
                        <Trash2 size={18} />
                      </Button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4 pb-32">
      <div className="h-[102px] flex items-center px-6 -mx-4 mb-4 bg-gradient-to-b from-orange-500/5 to-transparent">
        <button
          onClick={onBack}
          className="flex items-center gap-3 text-slate-300 hover:text-orange-400 transition-colors"
        >
          <ArrowLeft className="w-6 h-6" />
          <span className="text-lg font-semibold">Pengaturan</span>
        </button>
      </div>

      <div className="space-y-4">
        <div className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 backdrop-blur-sm border border-primary/20 rounded-3xl overflow-hidden">
          <button
            onClick={() => setShowCategories(true)}
            className="w-full flex items-center justify-between p-4 hover:bg-slate-700/30 transition-colors border-b border-slate-700/50"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-orange-500/20 rounded-lg flex items-center justify-center">
                <Tag className="w-5 h-5 text-orange-400" />
              </div>
              <span className="text-white font-medium">Kelola Kategori</span>
            </div>
            <ChevronRight className="w-5 h-5 text-slate-400" />
          </button>

          <button
            onClick={() => setShowPrivacy(true)}
            className="w-full flex items-center justify-between p-4 hover:bg-slate-700/30 transition-colors border-b border-slate-700/50"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-green-500/20 rounded-lg flex items-center justify-center">
                <Shield className="w-5 h-5 text-green-400" />
              </div>
              <span className="text-white font-medium">Kebijakan Privasi</span>
            </div>
            <ChevronRight className="w-5 h-5 text-slate-400" />
          </button>

          <button
            onClick={() => setShowAbout(true)}
            className="w-full flex items-center justify-between p-4 hover:bg-slate-700/30 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-blue-500/20 rounded-lg flex items-center justify-center">
                <Info className="w-5 h-5 text-blue-400" />
              </div>
              <span className="text-white font-medium">Tentang</span>
            </div>
            <ChevronRight className="w-5 h-5 text-slate-400" />
          </button>
        </div>

        <div className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 backdrop-blur-sm border border-primary/20 rounded-3xl p-6">
          <div className="flex flex-col items-center gap-4 text-center">
            <div className="w-12 h-12 bg-slate-700/50 rounded-full flex items-center justify-center">
              <Github className="w-7 h-7 text-slate-300" />
            </div>
            <div className="space-y-2">
              <h3 className="text-lg font-semibold text-white">Kontribusi Open Source</h3>
              <p className="text-sm text-slate-400">
                InSats adalah project open source. Kami mengundang Anda untuk berkontribusi dan membantu mengembangkan
                aplikasi ini bersama-sama.
              </p>
            </div>
            <a
              href="https://github.com/basnugroho/insats"
              target="_blank"
              rel="noopener noreferrer"
              className="w-full px-6 py-3 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors flex items-center justify-center gap-2"
            >
              <Github className="w-5 h-5" />
              <span className="font-medium">Lihat di GitHub</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}
