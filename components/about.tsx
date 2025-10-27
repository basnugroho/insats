"use client"

import { ArrowLeft, Bitcoin } from "lucide-react"

interface AboutProps {
  onBack: () => void
}

export default function About({ onBack }: AboutProps) {
  return (
    <div className="w-full max-w-md space-y-4">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <button
          onClick={onBack}
          className="p-2 hover:bg-slate-800/50 rounded-lg transition-colors"
          aria-label="Kembali"
        >
          <ArrowLeft className="w-5 h-5 text-slate-400" />
        </button>
        <h1 className="text-2xl font-bold text-white">Tentang</h1>
      </div>

      {/* Content */}
      <div className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 backdrop-blur-sm border border-primary/20 rounded-2xl p-6 space-y-6">
        {/* Logo */}
        <div className="flex flex-col items-center gap-3">
          <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center shadow-lg shadow-primary/30">
            <Bitcoin className="w-10 h-10 text-primary-foreground" strokeWidth={2.5} />
          </div>
          <h2 className="text-2xl font-bold bg-gradient-to-r from-primary via-orange-400 to-primary bg-clip-text text-transparent">
            InSats
          </h2>
          <p className="text-sm text-slate-400 text-center">Konversi harga barang ke satoshi</p>
        </div>

        {/* Description */}
        <div className="space-y-3 text-sm text-slate-300">
          <p>
            InSats adalah aplikasi yang membantu Anda mengkonversi harga barang dalam Rupiah ke satoshi (sats), unit
            terkecil dari Bitcoin.
          </p>
          <p>
            Dengan InSats, Anda dapat memahami nilai barang dalam perspektif Bitcoin dan melihat prediksi harga di masa
            depan berdasarkan data historis.
          </p>
        </div>

        {/* Features */}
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

        {/* Version */}
        <div className="pt-4 border-t border-slate-700/50 text-center">
          <p className="text-xs text-slate-500">Version 1.0.0</p>
          <p className="text-xs text-slate-500 mt-1">© 2025 InSats. All rights reserved.</p>
        </div>
      </div>
    </div>
  )
}
