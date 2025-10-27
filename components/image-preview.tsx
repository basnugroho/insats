"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ArrowLeft, Loader2, AlertCircle, Check, Map, Pencil } from "lucide-react"
import { detectPriceAndProduct, convertToSats, cleanupOCRWorker } from "@/lib/price-detection"
import { saveItem, getCategories } from "@/lib/storage"

interface ImagePreviewProps {
  image: string
  onBack: () => void
  onNavigateToData?: (savedItemId: string | null) => void
}

export default function ImagePreview({ image, onBack, onNavigateToData }: ImagePreviewProps) {
  const [isProcessing, setIsProcessing] = useState(true)
  const [detectedPrice, setDetectedPrice] = useState<string | null>(null)
  const [editablePrice, setEditablePrice] = useState("")
  const [satsAmount, setSatsAmount] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [processingStep, setProcessingStep] = useState("Initializing OCR...")
  const [isSaved, setIsSaved] = useState(false)
  const [savedItemId, setSavedItemId] = useState<string | null>(null)

  const [showManualForm, setShowManualForm] = useState(false)
  const [productName, setProductName] = useState("")
  const [manualPrice, setManualPrice] = useState("")
  const [category, setCategory] = useState("")
  const [location, setLocation] = useState<string>()
  const [coordinates, setCoordinates] = useState<{ lat: number; lon: number } | null>(null)
  const [isGettingLocation, setIsGettingLocation] = useState(false)

  const [isPriceEditing, setIsPriceEditing] = useState(false)
  const [isNameEditing, setIsNameEditing] = useState(false)

  const categories = getCategories()

  useEffect(() => {
    const processImage = async () => {
      try {
        setIsProcessing(true)
        setError(null)
        setProcessingStep("Detecting price tag...")

        const result = await detectPriceAndProduct(image)

        if (result.productName) {
          setProductName(result.productName)
          console.log("[v0] Auto-filled product name:", result.productName)
        }

        if (!result.price) {
          setShowManualForm(true)
          setIsProcessing(false)
          return
        }

        setDetectedPrice(result.price)
        const numericPrice = result.price.replace(/\D/g, "")
        setEditablePrice(numericPrice)

        setProcessingStep("Converting to Bitcoin...")

        const priceNum = Number.parseInt(numericPrice)
        const sats = await convertToSats(priceNum)
        setSatsAmount(sats)

        setIsProcessing(false)
      } catch (err) {
        console.error("Processing error:", err)
        setShowManualForm(true)
        setIsProcessing(false)
      }
    }

    processImage()

    return () => {
      cleanupOCRWorker()
    }
  }, [image])

  const handlePriceChange = async (value: string) => {
    setEditablePrice(value)

    if (value && !isNaN(Number(value))) {
      try {
        const numericPrice = Number.parseInt(value)
        const sats = await convertToSats(numericPrice)
        setSatsAmount(sats)
      } catch (err) {
        console.error("Error converting to sats:", err)
      }
    }
  }

  const getLocation = () => {
    setIsGettingLocation(true)
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          try {
            const lat = position.coords.latitude
            const lon = position.coords.longitude
            setCoordinates({ lat, lon })

            const response = await fetch(`/api/reverse-geocode?lat=${lat}&lon=${lon}`)
            const data = await response.json()
            if (data.city) {
              setLocation(data.city)
            } else if (data.suburb) {
              setLocation(data.suburb)
            }
          } catch (err) {
            console.error("Geocoding error:", err)
          }
          setIsGettingLocation(false)
        },
        (error) => {
          console.error("Geolocation error:", error)
          setIsGettingLocation(false)
        },
      )
    }
  }

  const isFormValid = () => {
    if (showManualForm) {
      const hasProductName = productName.trim().length > 0
      const hasPrice = manualPrice.trim().length > 0 && !isNaN(Number(manualPrice))
      const hasCategory = category.trim().length > 0
      return hasProductName && hasPrice && hasCategory
    }
    return editablePrice.trim().length > 0 && !isNaN(Number(editablePrice)) && satsAmount !== null
  }

  const handleManualSave = async () => {
    console.log("[v0] Manual save clicked")
    console.log("[v0] Form valid:", isFormValid())
    console.log("[v0] Product name:", productName)
    console.log("[v0] Manual price:", manualPrice)
    console.log("[v0] Category:", category)

    if (!isFormValid()) {
      alert("Mohon lengkapi semua field yang wajib diisi")
      return
    }

    setIsProcessing(true)
    setProcessingStep("Menyimpan data...")
    setError(null)

    try {
      const numericPrice = Number.parseInt(manualPrice.replace(/\D/g, ""))
      const sats = await convertToSats(numericPrice)
      const formattedPrice = `Rp ${numericPrice.toLocaleString("id-ID")}`

      const savedItem = await saveItem(image, productName.trim(), category, formattedPrice, sats, location)
      console.log("[v0] Item saved successfully:", savedItem.id)

      setSavedItemId(savedItem.id)
      setShowManualForm(false)
      setIsSaved(true)
      setIsProcessing(false)
      console.log("[v0] Success state set, isSaved:", true)
    } catch (error) {
      console.error("[v0] Error saving manual item:", error)
      setIsProcessing(false)
      setError(error instanceof Error ? error.message : "Terjadi kesalahan saat menyimpan data.")
      alert(error instanceof Error ? error.message : "Terjadi kesalahan saat menyimpan data. Silakan coba lagi.")
    }
  }

  const handleSave = async () => {
    console.log("[v0] Save clicked")
    console.log("[v0] Form valid:", isFormValid())
    console.log("[v0] Editable price:", editablePrice)
    console.log("[v0] Sats amount:", satsAmount)

    if (!isFormValid()) {
      alert("Data tidak valid, silakan coba lagi")
      return
    }

    if (!editablePrice || !satsAmount) {
      console.error("[v0] Missing price or sats amount")
      alert("Data tidak lengkap, silakan coba lagi")
      return
    }

    setIsProcessing(true)
    setProcessingStep("Menyimpan data...")
    setError(null)

    try {
      const numericPrice = Number.parseInt(editablePrice)
      const formattedPrice = `Rp ${numericPrice.toLocaleString("id-ID")}`

      const savedItem = await saveItem(
        image,
        productName.trim() || "Produk",
        category || "Lainnya",
        formattedPrice,
        satsAmount,
        location,
      )
      console.log("[v0] Item saved successfully:", savedItem.id)

      setSavedItemId(savedItem.id)
      setIsSaved(true)
      setIsProcessing(false)
      console.log("[v0] Success state set, isSaved:", true)
    } catch (error) {
      console.error("[v0] Error saving item:", error)
      setIsProcessing(false)
      setError(error instanceof Error ? error.message : "Terjadi kesalahan saat menyimpan data.")
      alert(error instanceof Error ? error.message : "Terjadi kesalahan saat menyimpan data. Silakan coba lagi.")
    }
  }

  const handleNavigateToData = () => {
    if (onNavigateToData && savedItemId) {
      onNavigateToData(savedItemId)
    }
  }

  const handleTakePhotoAgain = () => {
    setIsSaved(false)
    setSavedItemId(null)
    onBack()
  }

  return (
    <div className="w-full max-w-md">
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl overflow-hidden">
        <div className="p-4">
          <div className="flex items-center justify-between mb-6">
            <button
              onClick={onBack}
              className="flex items-center gap-2 text-slate-600 dark:text-slate-300 hover:text-primary transition-colors"
            >
              <ArrowLeft size={20} />
              <span className="text-sm font-medium">Kembali</span>
            </button>
            <h2 className="text-sm font-medium text-slate-600 dark:text-slate-300">Preview & Deteksi</h2>
          </div>

          {isProcessing ? (
            <div className="flex flex-col items-center justify-center py-12">
              <Loader2 size={48} className="text-blue-600 animate-spin mb-4" />
              <p className="text-slate-600 dark:text-slate-300 text-center text-sm">{processingStep}</p>
            </div>
          ) : isSaved ? (
            <div className="space-y-4">
              <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-6 text-center">
                <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Check size={32} className="text-white" />
                </div>
                <p className="text-lg font-bold text-green-900 dark:text-green-300 mb-2">Data Berhasil Tersimpan!</p>
                <p className="text-sm text-green-700 dark:text-green-400">Data berhasil disimpan ke perangkat Anda</p>
              </div>

              <Button onClick={handleNavigateToData} className="w-full bg-primary hover:bg-primary/90 text-white">
                Lihat Data Tersimpan
              </Button>

              <Button
                onClick={handleTakePhotoAgain}
                variant="outline"
                className="w-full border-orange-600 text-orange-600 hover:bg-orange-50 dark:border-orange-500 dark:text-orange-500 dark:hover:bg-orange-950 bg-transparent"
              >
                Ambil Foto Lagi
              </Button>
            </div>
          ) : showManualForm ? (
            <div className="space-y-4">
              <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 text-yellow-700 dark:text-yellow-300 px-4 py-3 rounded-lg flex gap-2">
                <AlertCircle size={20} className="flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-sm">Deteksi Otomatis Gagal</p>
                  <p className="text-sm">Silakan isi data secara manual</p>
                </div>
              </div>

              <div className="rounded-lg overflow-hidden bg-slate-100 dark:bg-slate-700 max-h-[240px]">
                <img src={image || "/placeholder.svg"} alt="Preview" className="w-full h-full object-cover" />
              </div>

              <div className="space-y-4">
                <div>
                  <Label htmlFor="productName" className="text-slate-700 dark:text-slate-200 font-medium">
                    Nama Barang
                  </Label>
                  <Input
                    id="productName"
                    value={productName}
                    onChange={(e) => setProductName(e.target.value)}
                    placeholder="Contoh: Indomie Goreng"
                    className="dark:bg-slate-700 dark:border-slate-600 dark:text-white text-slate-900 mt-1.5"
                  />
                </div>

                <div>
                  <Label htmlFor="price" className="text-slate-700 dark:text-slate-200 font-medium">
                    Harga (Rupiah)
                  </Label>
                  <Input
                    id="price"
                    type="number"
                    value={manualPrice}
                    onChange={(e) => setManualPrice(e.target.value)}
                    placeholder="Contoh: 3850"
                    className="dark:bg-slate-700 dark:border-slate-600 dark:text-white text-slate-900 mt-1.5"
                  />
                </div>

                <div>
                  <Label htmlFor="category" className="text-slate-700 dark:text-slate-200 font-medium">
                    Kategori (Opsional)
                  </Label>
                  <select
                    id="category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary dark:bg-slate-700 dark:text-white text-slate-900 mt-1.5"
                  >
                    <option value="" className="text-slate-400 dark:text-slate-500">
                      Pilih Kategori
                    </option>
                    {categories.map((cat) => (
                      <option key={cat} value={cat} className="text-slate-900 dark:text-white">
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <Label className="text-slate-700 dark:text-slate-300 font-medium">Deteksi Lokasi</Label>
                  <div className="flex gap-2 mt-1.5">
                    <div className="flex-1">
                      <Input
                        value={location || ""}
                        onChange={(e) => setLocation(e.target.value)}
                        placeholder="Contoh: Surabaya"
                        className="dark:bg-slate-700 dark:border-slate-600 dark:text-white text-slate-900"
                      />
                      {coordinates && (
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 px-1">
                          {coordinates.lat.toFixed(6)}, {coordinates.lon.toFixed(6)}
                        </p>
                      )}
                    </div>
                    <Button
                      onClick={getLocation}
                      disabled={isGettingLocation}
                      variant="outline"
                      size="icon"
                      className="dark:border-slate-600 dark:hover:bg-slate-700 bg-transparent flex-shrink-0 w-12"
                    >
                      {isGettingLocation ? <Loader2 className="animate-spin" size={20} /> : <Map size={20} />}
                    </Button>
                  </div>
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <Button onClick={onBack} className="flex-1 bg-orange-600 hover:bg-orange-700 text-white h-12">
                  Ulang Foto
                </Button>
                <Button
                  type="button"
                  onClick={handleManualSave}
                  onTouchEnd={(e) => {
                    e.preventDefault()
                    handleManualSave()
                  }}
                  disabled={!isFormValid()}
                  className="flex-1 bg-primary hover:bg-primary/90 text-white disabled:opacity-50 disabled:cursor-not-allowed h-12"
                >
                  Simpan
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="rounded-lg overflow-hidden bg-slate-100 dark:bg-slate-700 max-h-[240px]">
                <img src={image || "/placeholder.svg"} alt="Preview" className="w-full h-full object-cover" />
              </div>

              <div className="bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 rounded-lg p-4">
                <div className="mb-3">
                  <div className="flex items-center justify-between mb-2">
                    <Label htmlFor="detectedPrice" className="text-sm text-orange-600 dark:text-orange-400 font-bold">
                      Harga {detectedPrice && "(Terdeteksi)"}
                    </Label>
                    {!isPriceEditing && (
                      <button
                        onClick={() => setIsPriceEditing(true)}
                        className="p-1 hover:bg-orange-100 dark:hover:bg-orange-800 rounded transition-colors"
                      >
                        <Pencil size={16} className="text-orange-600 dark:text-orange-400" />
                      </button>
                    )}
                  </div>
                  {isPriceEditing ? (
                    <Input
                      id="detectedPrice"
                      type="number"
                      value={editablePrice}
                      onChange={(e) => handlePriceChange(e.target.value)}
                      onBlur={() => setIsPriceEditing(false)}
                      autoFocus
                      placeholder="Masukkan harga"
                      className="text-2xl font-bold dark:bg-slate-700 dark:border-slate-600 dark:text-white"
                    />
                  ) : (
                    <p className="text-3xl font-bold text-slate-900 dark:text-white">
                      Rp {Number.parseInt(editablePrice || "0").toLocaleString("id-ID")}
                    </p>
                  )}
                </div>

                <div className="border-t border-orange-200 dark:border-orange-700 pt-3 mt-3">
                  <p className="text-sm text-slate-700 dark:text-slate-300 mb-1 font-medium">Konversi ke Bitcoin:</p>
                  <p className="text-xl font-bold text-orange-600 dark:text-orange-400">
                    ₿ {satsAmount?.toLocaleString("id-ID")} sats
                  </p>
                  <p className="text-sm text-slate-300 dark:text-slate-400 mt-1 font-medium">
                    ≈{" "}
                    {((satsAmount || 0) / 100000000).toLocaleString("id-ID", {
                      minimumFractionDigits: 8,
                      maximumFractionDigits: 8,
                    })}{" "}
                    BTC
                  </p>
                </div>
              </div>

              <div className="space-y-4 border-t dark:border-slate-700 pt-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <Label htmlFor="productNameAuto" className="text-sm text-orange-600 dark:text-orange-400 font-bold">
                      Nama Barang {productName && "(Terdeteksi)"}
                    </Label>
                    {!isNameEditing && productName && (
                      <button
                        onClick={() => setIsNameEditing(true)}
                        className="p-1 hover:bg-slate-100 dark:hover:bg-slate-700 rounded transition-colors"
                      >
                        <Pencil size={16} className="text-orange-600 dark:text-orange-400" />
                      </button>
                    )}
                  </div>
                  {isNameEditing || !productName ? (
                    <Input
                      id="productNameAuto"
                      value={productName}
                      onChange={(e) => setProductName(e.target.value)}
                      onBlur={() => setIsNameEditing(false)}
                      autoFocus={isNameEditing}
                      placeholder="Contoh: Indomie Goreng"
                      className="dark:bg-slate-700 dark:border-slate-600 dark:text-white text-slate-900"
                    />
                  ) : (
                    <p className="text-lg font-semibold text-slate-900 dark:text-white px-3 py-2">{productName}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="categoryAuto" className="text-slate-700 dark:text-slate-300 font-medium">
                    Kategori (Opsional)
                  </Label>
                  <select
                    id="categoryAuto"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary dark:bg-slate-700 dark:text-white text-slate-900 mt-1.5"
                  >
                    <option value="" className="text-slate-400 dark:text-slate-500">
                      Pilih Kategori
                    </option>
                    {categories.map((cat) => (
                      <option key={cat} value={cat} className="text-slate-900 dark:text-white">
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <Label className="text-slate-700 dark:text-slate-300 font-medium">Deteksi Lokasi</Label>
                  <div className="flex gap-2 mt-1.5">
                    <div className="flex-1">
                      <Input
                        value={location || ""}
                        onChange={(e) => setLocation(e.target.value)}
                        placeholder="Contoh: Surabaya"
                        className="dark:bg-slate-700 dark:border-slate-600 dark:text-white text-slate-900"
                      />
                      {coordinates && (
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 px-1">
                          {coordinates.lat.toFixed(6)}, {coordinates.lon.toFixed(6)}
                        </p>
                      )}
                    </div>
                    <Button
                      onClick={getLocation}
                      disabled={isGettingLocation}
                      variant="outline"
                      size="icon"
                      className="dark:border-slate-600 dark:hover:bg-slate-700 bg-transparent flex-shrink-0 w-12"
                    >
                      {isGettingLocation ? <Loader2 className="animate-spin" size={20} /> : <Map size={20} />}
                    </Button>
                  </div>
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <Button onClick={onBack} className="flex-1 bg-orange-600 hover:bg-orange-700 text-white h-12">
                  Ulang Foto
                </Button>
                <Button
                  type="button"
                  onClick={handleSave}
                  onTouchEnd={(e) => {
                    e.preventDefault()
                    handleSave()
                  }}
                  disabled={!isFormValid()}
                  className="flex-1 bg-primary hover:bg-primary/90 text-white disabled:opacity-50 disabled:cursor-not-allowed h-12"
                >
                  Simpan
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
