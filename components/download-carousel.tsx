"use client"

import type React from "react"
import { useState } from "react"
import { ChevronLeft, ChevronRight, Bitcoin } from "lucide-react"
import PriceHistory from "./price-history"

interface DownloadCarouselProps {
  image: string
  productName?: string
  category?: string
  price: string
  sats: number
  location?: string
  date: string
  currentPrice: number
  timestamp?: number
}

export default function DownloadCarousel({
  image,
  productName,
  category,
  price,
  sats,
  location,
  date,
  currentPrice,
  timestamp,
}: DownloadCarouselProps) {
  const [currentSlide, setCurrentSlide] = useState(0)
  const [touchStart, setTouchStart] = useState(0)
  const [touchEnd, setTouchEnd] = useState(0)

  const slides = [
    { id: "info", title: "Info Produk" },
    { id: "chart", title: "Riwayat & Prediksi" },
  ]

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStart(e.targetTouches[0].clientX)
  }

  const handleTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX)
  }

  const handleTouchEnd = () => {
    if (touchStart - touchEnd > 75) {
      nextSlide()
    }
    if (touchStart - touchEnd < -75) {
      prevSlide()
    }
  }

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length)
  }

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length)
  }

  const sats5YearsAgo = Math.round(sats * Math.pow(1 + 0.3966, 5))
  const btc5YearsAgo = sats5YearsAgo / 100000000
  const cagr = -39.66
  const discountPerYear = Math.abs(cagr)
  const totalDiscount5Years = (1 - Math.pow(1 + cagr / 100, 5)) * 100
  const satsPrediction5Years = Math.round(sats * Math.pow(1 + cagr / 100, 5))
  const predictionIdr = (satsPrediction5Years / 100000000) * currentPrice

  function getTimezoneByLocation(location?: string): string {
    if (!location) return "WIB"

    const locationLower = location.toLowerCase()

    // WIT (Waktu Indonesia Timur) - Papua, Maluku
    const witRegions = [
      "papua",
      "jayapura",
      "manokwari",
      "sorong",
      "merauke",
      "timika",
      "maluku",
      "ambon",
      "ternate",
      "tidore",
    ]

    if (witRegions.some((region) => locationLower.includes(region))) {
      return "WIT"
    }

    // WITA (Waktu Indonesia Tengah) - Sulawesi, Bali, NTB, NTT, Kalimantan Timur/Utara
    const witaRegions = [
      "sulawesi",
      "makassar",
      "manado",
      "palu",
      "kendari",
      "gorontalo",
      "bali",
      "denpasar",
      "nusa tenggara",
      "mataram",
      "kupang",
      "lombok",
      "flores",
      "kalimantan timur",
      "kalimantan utara",
      "samarinda",
      "balikpapan",
      "tarakan",
    ]

    if (witaRegions.some((region) => locationLower.includes(region))) {
      return "WITA"
    }

    // Default WIB (Waktu Indonesia Barat) - Jawa, Sumatra, Kalimantan Barat/Tengah/Selatan
    return "WIB"
  }

  function formatDateWithTimezone(dateString: string, location?: string, timestamp?: number): string {
    const timezone = getTimezoneByLocation(location)

    // Use timestamp if available, otherwise try to parse date string
    const dateObj = timestamp ? new Date(timestamp) : new Date(dateString)

    // Check if date is valid
    if (isNaN(dateObj.getTime())) {
      console.error("[v0] Invalid date:", dateString, timestamp)
      return `Invalid Date ${timezone}`
    }

    const year = dateObj.getFullYear()
    const month = String(dateObj.getMonth() + 1).padStart(2, "0")
    const day = String(dateObj.getDate()).padStart(2, "0")
    const hours = String(dateObj.getHours()).padStart(2, "0")
    const minutes = String(dateObj.getMinutes()).padStart(2, "0")
    const seconds = String(dateObj.getSeconds()).padStart(2, "0")

    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds} ${timezone}`
  }

  function formatLocation(location?: string): string {
    if (!location) return ""

    // If location already has comma, assume it's in correct format
    if (location.includes(",")) {
      const parts = location.split(",").map((p) => p.trim())
      if (parts.length >= 2) {
        // Format: Kecamatan, Kab/Kota
        return `${parts[0]}, ${parts[1]}`
      }
    }

    return location
  }

  return (
    <div className="space-y-3">
      <div className="overflow-hidden rounded-lg relative" style={{ maxHeight: "280px" }}>
        <img src={image || "/placeholder.svg"} alt="Product" className="w-full h-full object-cover" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center gap-2 opacity-25 pointer-events-none">
          <div className="w-12 h-12 bg-gray-600 rounded-2xl flex items-center justify-center">
            <Bitcoin className="w-8 h-8 text-gray-300" />
          </div>
          <span className="text-4xl font-bold text-gray-400">InSats</span>
        </div>
      </div>

      <div className="flex items-center justify-center gap-2 px-2">
        {slides.map((slide, index) => (
          <button
            key={slide.id}
            onClick={() => setCurrentSlide(index)}
            className={`h-2 rounded-full transition-all ${
              currentSlide === index ? "w-8 bg-primary" : "w-2 bg-slate-600"
            }`}
          />
        ))}
      </div>

      <div
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        className="overflow-hidden"
        style={{ minHeight: "450px" }}
      >
        <div
          className="flex transition-transform duration-300"
          style={{ transform: `translateX(-${currentSlide * 100}%)` }}
        >
          {/* Info Slide */}
          <div className="w-full flex-shrink-0">
            <div className="space-y-2.5 px-2">
              {productName && (
                <div className="flex justify-between items-baseline gap-2">
                  <p className="text-slate-300 text-xs">Nama Produk:</p>
                  <p className="text-base font-semibold text-white text-right break-words">{productName}</p>
                </div>
              )}

              {category && (
                <div className="flex justify-between items-baseline gap-2">
                  <p className="text-slate-300 text-xs">Kategori:</p>
                  <p className="text-sm text-white break-words text-right">{category}</p>
                </div>
              )}

              <div className="flex justify-between items-baseline gap-2">
                <p className="text-slate-300 text-xs">Harga:</p>
                <p className="text-base font-bold text-white">{price}</p>
              </div>

              <div className="pt-1.5 border-t border-slate-600">
                <p className="text-slate-300 text-xs mb-1">Konversi Bitcoin:</p>
                <p className="text-xl font-bold text-primary">₿ {Math.round(sats).toLocaleString("id-ID")} sats</p>
                <p className="text-xs text-slate-200 mt-0.5">
                  ≈{" "}
                  {(sats / 100000000)
                    .toLocaleString("id-ID", { minimumFractionDigits: 8, maximumFractionDigits: 8 })
                    .replace(/\./g, ",")}{" "}
                  BTC
                </p>
              </div>

              <div className="flex justify-between items-start text-xs pt-1.5 border-t border-slate-600 gap-2">
                {location && (
                  <div className="flex-1">
                    <p className="text-slate-300">Lokasi:</p>
                    <p className="text-white text-xs break-words">{formatLocation(location)}</p>
                  </div>
                )}
                <div className="text-right flex-1">
                  <p className="text-slate-300">Tanggal:</p>
                  <p className="text-white text-xs break-words">{formatDateWithTimezone(date, location, timestamp)}</p>
                </div>
              </div>
            </div>

            <div className="mt-3">
              <h3 className="text-sm font-semibold text-white mb-2">Harga dalam Sats</h3>

              <div className="bg-gradient-to-r from-slate-700/50 to-slate-800/50 rounded-lg p-2.5 border border-primary/20">
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <p className="text-slate-200 text-xs mb-1">Diskon 5 Tahun Terakhir</p>
                    <p className="text-2xl font-bold text-green-400">{discountPerYear.toFixed(1)}%</p>
                    <p className="text-xs text-slate-300">per tahun</p>
                  </div>
                  <div className="text-right">
                    <p className="text-slate-200 text-xs mb-1">Total Diskon 5 Tahun</p>
                    <p className="text-2xl font-bold text-green-400">{totalDiscount5Years.toFixed(1)}%</p>
                    <p className="text-xs text-slate-300">total</p>
                  </div>
                </div>
              </div>

              <div className="bg-slate-700/50 rounded-lg p-2.5 border border-primary/20 mt-2.5">
                <p className="text-slate-200 text-xs mb-2">Prediksi +5 Tahun</p>
                <div className="flex items-end justify-between">
                  <div>
                    <p className="text-xl font-bold text-primary">
                      ₿ {Math.round(satsPrediction5Years).toLocaleString("id-ID")} sats
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-base font-bold text-green-400">
                      Rp{" "}
                      {predictionIdr < 1
                        ? predictionIdr.toLocaleString("id-ID", {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })
                        : Math.round(predictionIdr).toLocaleString("id-ID")}
                    </p>
                    <p className="text-xs text-slate-300">setara hari ini</p>
                  </div>
                </div>
              </div>

              <div className="bg-orange-900/30 rounded-lg p-2 border border-orange-500/50 mt-2.5">
                <p className="text-xs text-orange-100 leading-relaxed font-medium break-words">
                  Prediksi berdasarkan data historis, bukan nasihat keuangan, pelajari Bitcoin lebih lanjut
                </p>
              </div>
            </div>
          </div>

          {/* Chart Slide */}
          <div className="w-full flex-shrink-0">
            <PriceHistory currentPrice={currentPrice} currentSats={sats} productPrice={price} />
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between px-2">
        <button
          onClick={prevSlide}
          disabled={currentSlide === 0}
          className="p-2 bg-slate-700 hover:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors"
        >
          <ChevronLeft className="w-5 h-5 text-white" />
        </button>
        <p className="text-sm text-slate-400">
          {currentSlide + 1} / {slides.length}
        </p>
        <button
          onClick={nextSlide}
          disabled={currentSlide === slides.length - 1}
          className="p-2 bg-slate-700 hover:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors"
        >
          <ChevronRight className="w-5 h-5 text-white" />
        </button>
      </div>
    </div>
  )
}
