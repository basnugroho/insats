"use client"

import React from "react"

import { useState } from "react"
import { ArrowLeft, Plus, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"

interface Pengeluaran {
  id: string
  nama: string
  harga: number
  sats: number
  kategori: string
  tanggal: string
}

interface CatatPengeluaranProps {
  onBack: () => void
}

export default function CatatPengeluaran({ onBack }: CatatPengeluaranProps) {
  const [pengeluaran, setPengeluaran] = useState<Pengeluaran[]>([])
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({
    nama: "",
    harga: "",
    kategori: "makanan",
  })
  const [btcRate, setBtcRate] = useState(0)

  // Fetch BTC rate
  React.useEffect(() => {
    const fetchRate = async () => {
      try {
        const response = await fetch("https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=idr")
        const data = await response.json()
        setBtcRate(data.bitcoin.idr)
      } catch (error) {
        console.error("Error fetching BTC rate:", error)
      }
    }
    fetchRate()
  }, [])

  const handleAddPengeluaran = () => {
    if (!formData.nama || !formData.harga) {
      alert("Lengkapi semua field")
      return
    }

    const harga = Number.parseFloat(formData.harga)
    const sats = Math.round((harga / btcRate) * 100000000)

    const newPengeluaran: Pengeluaran = {
      id: Date.now().toString(),
      nama: formData.nama,
      harga,
      sats,
      kategori: formData.kategori,
      tanggal: new Date().toLocaleDateString("id-ID"),
    }

    setPengeluaran([newPengeluaran, ...pengeluaran])
    setFormData({ nama: "", harga: "", kategori: "makanan" })
    setShowForm(false)
  }

  const handleDeletePengeluaran = (id: string) => {
    setPengeluaran(pengeluaran.filter((item) => item.id !== id))
  }

  const totalHarga = pengeluaran.reduce((sum, item) => sum + item.harga, 0)
  const totalSats = pengeluaran.reduce((sum, item) => sum + item.sats, 0)

  const kategoriColors: Record<string, string> = {
    makanan: "bg-blue-500/20 text-blue-300",
    transportasi: "bg-green-500/20 text-green-300",
    hiburan: "bg-purple-500/20 text-purple-300",
    lainnya: "bg-slate-500/20 text-slate-300",
  }

  return (
    <div className="space-y-4">
      {/* Back Button */}
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-slate-400 hover:text-primary transition-colors mb-4"
      >
        <ArrowLeft className="w-5 h-5" />
        <span className="text-sm font-medium">Kembali</span>
      </button>

      {/* Summary */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700 rounded-xl p-4">
          <p className="text-slate-400 text-xs mb-1">Total Pengeluaran</p>
          <p className="text-white font-bold text-lg">Rp {totalHarga.toLocaleString("id-ID")}</p>
        </div>
        <div className="bg-gradient-to-br from-primary/20 to-primary/10 border border-primary/30 rounded-xl p-4">
          <p className="text-slate-400 text-xs mb-1">Total Sats</p>
          <p className="text-primary font-bold text-lg">{totalSats.toLocaleString("id-ID")} sats</p>
        </div>
      </div>

      {/* Add Button */}
      <Button onClick={() => setShowForm(!showForm)} className="w-full bg-primary hover:bg-primary/90 text-white">
        <Plus className="w-5 h-5 mr-2" />
        Tambah Pengeluaran
      </Button>

      {/* Form */}
      {showForm && (
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-4 space-y-3">
          <input
            type="text"
            placeholder="Nama barang"
            value={formData.nama}
            onChange={(e) => setFormData({ ...formData, nama: e.target.value })}
            className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-primary text-sm"
          />
          <input
            type="number"
            placeholder="Harga (Rp)"
            value={formData.harga}
            onChange={(e) => setFormData({ ...formData, harga: e.target.value })}
            className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-primary text-sm"
          />
          <select
            value={formData.kategori}
            onChange={(e) => setFormData({ ...formData, kategori: e.target.value })}
            className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-primary text-sm"
          >
            <option value="makanan">Makanan</option>
            <option value="transportasi">Transportasi</option>
            <option value="hiburan">Hiburan</option>
            <option value="lainnya">Lainnya</option>
          </select>
          <div className="flex gap-2">
            <Button
              onClick={() => setShowForm(false)}
              variant="outline"
              className="flex-1 border-slate-600 text-slate-300"
            >
              Batal
            </Button>
            <Button onClick={handleAddPengeluaran} className="flex-1 bg-primary hover:bg-primary/90 text-white">
              Simpan
            </Button>
          </div>
        </div>
      )}

      {/* List */}
      <div className="space-y-2 max-h-96 overflow-y-auto">
        {pengeluaran.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-slate-400 text-sm">Belum ada pengeluaran</p>
          </div>
        ) : (
          pengeluaran.map((item) => (
            <div
              key={item.id}
              className="bg-slate-800 border border-slate-700 rounded-lg p-3 flex items-center justify-between"
            >
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="text-white font-medium text-sm">{item.nama}</h3>
                  <span
                    className={`text-xs px-2 py-1 rounded ${kategoriColors[item.kategori] || kategoriColors.lainnya}`}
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
                className="ml-2 p-2 hover:bg-red-500/20 rounded-lg transition-colors"
              >
                <Trash2 className="w-4 h-4 text-red-400" />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
