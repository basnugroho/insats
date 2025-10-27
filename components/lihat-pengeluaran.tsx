"use client"

import { useState, useEffect } from "react"
import { ArrowLeft, Trash2, Filter } from "lucide-react"

interface Pengeluaran {
  id: string
  nama: string
  harga: number
  sats: number
  kategori: string
  tanggal: string
}

interface LihatPengeluaranProps {
  onBack: () => void
}

export default function LihatPengeluaran({ onBack }: LihatPengeluaranProps) {
  const [pengeluaran, setPengeluaran] = useState<Pengeluaran[]>([])
  const [filterKategori, setFilterKategori] = useState<string>("semua")
  const [searchTerm, setSearchTerm] = useState("")

  // Load pengeluaran from localStorage
  useEffect(() => {
    const stored = localStorage.getItem("pengeluaran")
    if (stored) {
      try {
        setPengeluaran(JSON.parse(stored))
      } catch (err) {
        console.error("Error loading pengeluaran:", err)
      }
    }
  }, [])

  // Save pengeluaran to localStorage
  useEffect(() => {
    localStorage.setItem("pengeluaran", JSON.stringify(pengeluaran))
  }, [pengeluaran])

  const filteredPengeluaran = pengeluaran.filter((item) => {
    const matchKategori = filterKategori === "semua" || item.kategori === filterKategori
    const matchSearch = item.nama.toLowerCase().includes(searchTerm.toLowerCase())
    return matchKategori && matchSearch
  })

  const handleDeletePengeluaran = (id: string) => {
    setPengeluaran(pengeluaran.filter((item) => item.id !== id))
  }

  const totalHarga = filteredPengeluaran.reduce((sum, item) => sum + item.harga, 0)
  const totalSats = filteredPengeluaran.reduce((sum, item) => sum + item.sats, 0)

  const kategoriColors: Record<string, string> = {
    makanan: "bg-blue-500/20 text-blue-300",
    transportasi: "bg-green-500/20 text-green-300",
    hiburan: "bg-purple-500/20 text-purple-300",
    lainnya: "bg-slate-500/20 text-slate-300",
  }

  const kategoriList = ["semua", "makanan", "transportasi", "hiburan", "lainnya"]

  return (
    <div className="w-full max-w-md space-y-4">
      {/* Back Button */}
      <button onClick={onBack} className="flex items-center gap-2 text-slate-400 hover:text-primary transition-colors">
        <ArrowLeft className="w-5 h-5" />
        <span className="text-sm font-medium">Kembali</span>
      </button>

      {/* Header */}
      <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl shadow-2xl overflow-hidden border border-primary/30 p-6">
        <h2 className="text-2xl font-bold text-white mb-4">Riwayat Pengeluaran</h2>

        {/* Summary */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          <div className="bg-slate-700/50 border border-slate-600 rounded-lg p-3">
            <p className="text-slate-400 text-xs mb-1">Total Pengeluaran</p>
            <p className="text-white font-bold text-lg">Rp {totalHarga.toLocaleString("id-ID")}</p>
          </div>
          <div className="bg-primary/20 border border-primary/30 rounded-lg p-3">
            <p className="text-slate-400 text-xs mb-1">Total Sats</p>
            <p className="text-primary font-bold text-lg">{totalSats.toLocaleString("id-ID")} sats</p>
          </div>
        </div>

        {/* Search */}
        <input
          type="text"
          placeholder="Cari pengeluaran..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary text-sm mb-3"
        />

        {/* Filter Kategori */}
        <div className="flex items-center gap-2 mb-4 overflow-x-auto pb-2">
          <Filter size={16} className="text-slate-400 flex-shrink-0" />
          {kategoriList.map((kat) => (
            <button
              key={kat}
              onClick={() => setFilterKategori(kat)}
              className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
                filterKategori === kat ? "bg-primary text-white" : "bg-slate-700 text-slate-300 hover:bg-slate-600"
              }`}
            >
              {kat === "semua" ? "Semua" : kat.charAt(0).toUpperCase() + kat.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* List */}
      <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl shadow-2xl overflow-hidden border border-primary/30 p-6">
        <div className="space-y-2 max-h-96 overflow-y-auto">
          {filteredPengeluaran.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-slate-400 text-sm">
                {pengeluaran.length === 0 ? "Belum ada pengeluaran" : "Tidak ada hasil pencarian"}
              </p>
            </div>
          ) : (
            filteredPengeluaran.map((item) => (
              <div
                key={item.id}
                className="bg-slate-700/50 border border-slate-600 rounded-lg p-3 flex items-center justify-between hover:bg-slate-700/70 transition-colors"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="text-white font-medium text-sm truncate">{item.nama}</h3>
                    <span
                      className={`text-xs px-2 py-1 rounded-full flex-shrink-0 ${
                        kategoriColors[item.kategori] || kategoriColors.lainnya
                      }`}
                    >
                      {item.kategori}
                    </span>
                  </div>
                  <div className="flex gap-4 text-xs text-slate-400">
                    <span>Rp {item.harga.toLocaleString("id-ID")}</span>
                    <span className="text-primary">{item.sats.toLocaleString("id-ID")} sats</span>
                    <span>{item.tanggal}</span>
                  </div>
                </div>
                <button
                  onClick={() => handleDeletePengeluaran(item.id)}
                  className="ml-2 p-2 hover:bg-red-500/20 rounded-lg transition-colors flex-shrink-0"
                >
                  <Trash2 className="w-4 h-4 text-red-400" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
