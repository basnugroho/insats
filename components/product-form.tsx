"use client"

import type React from "react"

import { useState, useMemo, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { ArrowLeft, MapPin, Loader2, Search } from "lucide-react"
import PriceHistory from "./price-history"

interface ProductFormProps {
  editedImage: string
  detectedPrice: string
  onSubmit: (data: any) => void
  onBack: () => void
  action?: "upload" | "catat" | null
}

const PRODUCT_SUGGESTIONS = {
  makanan: ["Mie Instan", "Beras", "Minyak Goreng", "Gula", "Garam", "Telur", "Susu", "Roti"],
  elektronik: ["Charger", "Kabel USB", "Headphone", "Power Bank", "Lampu LED", "Baterai"],
  kecantikan: ["Sabun", "Shampo", "Pasta Gigi", "Deodorant", "Lotion", "Masker Wajah"],
  pakaian: ["Kaos", "Celana", "Jaket", "Sepatu", "Topi", "Sarung Tangan"],
  rumah: ["Sapu", "Pel", "Ember", "Sikat", "Lap Kain", "Pengharum Ruangan"],
  other: [],
}

export default function ProductForm({ editedImage, detectedPrice, onSubmit, onBack, action }: ProductFormProps) {
  const [formData, setFormData] = useState({
    productName: "",
    category: "other",
    includeLocation: false,
    latitude: null as number | null,
    longitude: null as number | null,
    city: "",
    locationName: "",
    quantity: 1,
    shouldUpload: true,
    shouldRecordExpense: false,
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [locationError, setLocationError] = useState<string | null>(null)
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [loadingCity, setLoadingCity] = useState(false)
  const [cityInput, setCityInput] = useState("")
  const [showPriceHistory, setShowPriceHistory] = useState(false)
  const [satsAmount, setSatsAmount] = useState(0)
  const [loadingSats, setLoadingSats] = useState(true)

  const numericPrice = useMemo(() => {
    return Number.parseInt(detectedPrice.replace(/\D/g, ""))
  }, [detectedPrice])

  useEffect(() => {
    const fetchSatsConversion = async () => {
      try {
        setLoadingSats(true)
        const { convertToSats } = await import("@/lib/price-detection")
        const sats = await convertToSats(numericPrice)
        setSatsAmount(sats)
      } catch (err) {
        console.error("[v0] Error converting to sats:", err)
        const fallbackSats = Math.round((numericPrice / 750000000) * 100000000)
        setSatsAmount(fallbackSats)
      } finally {
        setLoadingSats(false)
      }
    }

    if (numericPrice > 0) {
      fetchSatsConversion()
    }
  }, [numericPrice])

  const suggestions = useMemo(() => {
    if (!formData.productName) return []
    const categoryProducts = PRODUCT_SUGGESTIONS[formData.category as keyof typeof PRODUCT_SUGGESTIONS] || []
    return categoryProducts.filter((product) => product.toLowerCase().includes(formData.productName.toLowerCase()))
  }, [formData.productName, formData.category])

  const detectCityFromCoordinates = async (lat: number, lon: number) => {
    try {
      setLoadingCity(true)
      const response = await fetch(`/api/reverse-geocode?lat=${lat}&lon=${lon}`)
      if (response.ok) {
        const data = await response.json()
        setFormData((prev) => ({
          ...prev,
          city: data.city || "Lokasi terdeteksi",
          locationName: data.locationName || "",
        }))
      }
    } catch (err) {
      console.error("Error detecting city:", err)
    } finally {
      setLoadingCity(false)
    }
  }

  const handleLocationToggle = async (checked: boolean) => {
    setFormData((prev) => ({ ...prev, includeLocation: checked }))

    if (checked) {
      try {
        setLocationError(null)
        const position = await new Promise<GeolocationCoordinates>((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(
            (pos) => resolve(pos.coords),
            (err) => reject(err),
          )
        })

        setFormData((prev) => ({
          ...prev,
          latitude: position.latitude,
          longitude: position.longitude,
        }))

        await detectCityFromCoordinates(position.latitude, position.longitude)
      } catch (err) {
        setLocationError("Tidak dapat mengakses lokasi. Pastikan izin lokasi diberikan.")
        setFormData((prev) => ({ ...prev, includeLocation: false }))
      }
    }
  }

  const handleCityInput = async (value: string) => {
    setCityInput(value)
    setFormData((prev) => ({ ...prev, city: value }))

    if (value.length > 2) {
      try {
        setLoadingCity(true)
        const response = await fetch(`/api/geocode-city?city=${encodeURIComponent(value)}`)
        if (response.ok) {
          const data = await response.json()
          if (data.latitude && data.longitude) {
            setFormData((prev) => ({
              ...prev,
              latitude: data.latitude,
              longitude: data.longitude,
              city: data.city,
              locationName: data.locationName || "",
            }))
          }
        }
      } catch (err) {
        console.error("Error geocoding city:", err)
      } finally {
        setLoadingCity(false)
      }
    }
  }

  const handleSuggestionClick = (suggestion: string) => {
    setFormData((prev) => ({ ...prev, productName: suggestion }))
    setShowSuggestions(false)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      await new Promise((resolve) => setTimeout(resolve, 1500))

      onSubmit({
        ...formData,
        detectedPrice,
        satsAmount,
        image: editedImage,
        action: action,
        totalPrice: numericPrice * formData.quantity,
        totalSats: satsAmount * formData.quantity,
      })
    } catch (err) {
      console.error("Submit error:", err)
    } finally {
      setIsSubmitting(false)
    }
  }

  const formTitle = action === "catat" ? "Catat Pengeluaran" : "Info Produk"
  const submitButtonText = action === "catat" ? "Catat Pengeluaran" : "Unggah Data"
  const totalPrice = numericPrice * formData.quantity
  const totalSats = satsAmount * formData.quantity

  return (
    <div className="w-full max-w-md">
      <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl shadow-2xl overflow-hidden border border-primary/30">
        <div className="p-6">
          <div className="flex items-center gap-2 mb-6">
            <button onClick={onBack} className="p-2 hover:bg-slate-700 rounded-lg transition-colors">
              <ArrowLeft size={24} className="text-slate-300" />
            </button>
            <h2 className="text-2xl font-bold text-white">{formTitle}</h2>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Image Preview */}
            <div className="rounded-lg overflow-hidden bg-slate-700">
              <img
                src={editedImage || "/placeholder.svg"}
                alt="Product"
                className="w-full h-auto max-h-48 object-cover"
              />
            </div>

            {/* Category */}
            <div>
              <label className="block text-sm font-semibold text-white mb-2">Kategori Produk</label>
              <select
                value={formData.category}
                onChange={(e) => setFormData((prev) => ({ ...prev, category: e.target.value }))}
                className="w-full px-4 py-2 border border-slate-600 bg-slate-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="makanan">Makanan & Minuman</option>
                <option value="elektronik">Elektronik</option>
                <option value="kecantikan">Kecantikan & Perawatan</option>
                <option value="pakaian">Pakaian & Aksesori</option>
                <option value="rumah">Rumah Tangga</option>
                <option value="other">Lainnya</option>
              </select>
            </div>

            {/* Product Name with Auto-fill */}
            <div>
              <label className="block text-sm font-semibold text-white mb-2">Nama Produk</label>
              <div className="relative">
                <input
                  type="text"
                  value={formData.productName}
                  onChange={(e) => {
                    setFormData((prev) => ({ ...prev, productName: e.target.value }))
                    setShowSuggestions(true)
                  }}
                  onFocus={() => setShowSuggestions(true)}
                  placeholder="Masukkan nama produk"
                  className="w-full px-4 py-2 border border-slate-600 bg-slate-700 text-white placeholder-slate-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                  required
                />

                {showSuggestions && suggestions.length > 0 && (
                  <div className="absolute top-full left-0 right-0 mt-1 bg-slate-700 border border-slate-600 rounded-lg shadow-lg z-10">
                    {suggestions.map((suggestion) => (
                      <button
                        key={suggestion}
                        type="button"
                        onClick={() => handleSuggestionClick(suggestion)}
                        className="w-full text-left px-4 py-2 hover:bg-slate-600 text-white text-sm first:rounded-t-lg last:rounded-b-lg transition-colors"
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {action === "catat" && (
              <div>
                <label className="block text-sm font-semibold text-white mb-2">Jumlah Barang</label>
                <input
                  type="number"
                  min="1"
                  value={formData.quantity}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, quantity: Math.max(1, Number.parseInt(e.target.value) || 1) }))
                  }
                  className="w-full px-4 py-2 border border-slate-600 bg-slate-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                  required
                />
              </div>
            )}

            {/* Location Section */}
            <div className="bg-slate-700/50 rounded-lg p-4 space-y-3 border border-slate-600">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <MapPin size={20} className="text-slate-400" />
                  <label className="text-sm font-semibold text-white">Sertakan Lokasi (Opsional)</label>
                </div>
                <input
                  type="checkbox"
                  checked={formData.includeLocation}
                  onChange={(e) => handleLocationToggle(e.target.checked)}
                  className="w-5 h-5 rounded border-slate-600 text-primary focus:ring-primary"
                />
              </div>

              {formData.includeLocation && (
                <div className="space-y-3">
                  <div className="relative">
                    <div className="flex items-center gap-2 mb-2">
                      <Search size={16} className="text-slate-400" />
                      <label className="text-xs font-semibold text-slate-300">Kota / Lokasi</label>
                      {loadingCity && <Loader2 size={14} className="animate-spin text-primary" />}
                    </div>
                    <input
                      type="text"
                      value={cityInput}
                      onChange={(e) => handleCityInput(e.target.value)}
                      placeholder="Ketik kota atau izinkan auto-deteksi"
                      className="w-full px-3 py-2 border border-slate-600 bg-slate-700 text-white placeholder-slate-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-sm"
                    />
                  </div>

                  {formData.latitude && formData.longitude && (
                    <div className="text-xs text-slate-300 bg-slate-700 rounded p-2 space-y-1 border border-slate-600">
                      <p>📍 Kota: {formData.city || "Mendeteksi..."}</p>
                      <p>📍 Lat: {formData.latitude.toFixed(4)}</p>
                      <p>📍 Lon: {formData.longitude.toFixed(4)}</p>
                    </div>
                  )}
                </div>
              )}

              {locationError && <p className="text-xs text-red-400">{locationError}</p>}
            </div>

            {/* Price Info */}
            <div className="bg-primary/20 border border-primary/40 rounded-lg p-4">
              <p className="text-xs text-slate-300 mb-1">Harga Terdeteksi:</p>
              <p className="text-lg font-bold text-white mb-3">{detectedPrice}</p>
              <p className="text-xs text-slate-300 mb-1">Konversi Bitcoin (Sats):</p>
              {loadingSats ? (
                <div className="flex items-center gap-2">
                  <Loader2 size={16} className="animate-spin text-primary" />
                  <span className="text-sm text-slate-300">Menghitung...</span>
                </div>
              ) : (
                <div className="space-y-1">
                  <p className="text-2xl font-bold text-primary">{satsAmount.toLocaleString("id-ID")} sats</p>
                  <p className="text-sm text-slate-400">≈ {(satsAmount / 100000000).toFixed(8)} BTC</p>
                </div>
              )}

              {action === "catat" && formData.quantity > 1 && (
                <div className="mt-3 pt-3 border-t border-primary/30 space-y-1">
                  <p className="text-xs text-slate-300">Total ({formData.quantity}x):</p>
                  <p className="text-lg font-bold text-white">Rp {totalPrice.toLocaleString("id-ID")}</p>
                  <p className="text-lg font-bold text-primary">{totalSats.toLocaleString("id-ID")} sats</p>
                  <p className="text-sm text-slate-400">≈ {(totalSats / 100000000).toFixed(8)} BTC</p>
                </div>
              )}
            </div>

            {/* Price History Toggle */}
            <button
              type="button"
              onClick={() => setShowPriceHistory(!showPriceHistory)}
              className="w-full px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg text-sm font-medium transition-colors border border-slate-600"
            >
              {showPriceHistory ? "Sembunyikan" : "Lihat"} Riwayat Harga
            </button>

            {showPriceHistory && (
              <div className="max-h-96 overflow-y-auto">
                <PriceHistory currentPrice={numericPrice} currentSats={satsAmount} />
              </div>
            )}

            <div className="space-y-3 bg-slate-700/50 rounded-lg p-4 border border-slate-600">
              <div className="flex items-center justify-between">
                <label className="text-sm font-semibold text-white">Unggah Data Produk</label>
                <input
                  type="checkbox"
                  checked={formData.shouldUpload}
                  onChange={(e) => setFormData((prev) => ({ ...prev, shouldUpload: e.target.checked }))}
                  className="w-5 h-5 rounded border-slate-600 text-primary focus:ring-primary"
                />
              </div>
              <div className="flex items-center justify-between">
                <label className="text-sm font-semibold text-white">Catat Sebagai Pengeluaran</label>
                <input
                  type="checkbox"
                  checked={formData.shouldRecordExpense}
                  onChange={(e) => setFormData((prev) => ({ ...prev, shouldRecordExpense: e.target.checked }))}
                  className="w-5 h-5 rounded border-slate-600 text-primary focus:ring-primary"
                />
              </div>
            </div>

            {/* Submit Button */}
            <Button
              type="submit"
              disabled={
                isSubmitting ||
                !formData.productName ||
                loadingSats ||
                (!formData.shouldUpload && !formData.shouldRecordExpense)
              }
              className="w-full bg-primary hover:bg-primary/90 text-white font-semibold py-3 disabled:opacity-50 transition-colors"
            >
              {isSubmitting ? (
                <div className="flex items-center gap-2">
                  <Loader2 size={20} className="animate-spin" />
                  Memproses...
                </div>
              ) : (
                submitButtonText
              )}
            </Button>
          </form>
        </div>
      </div>
    </div>
  )
}
