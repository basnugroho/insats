"use client"

import { useState, useEffect } from "react"
import { ArrowLeft, Trash2, Eye, Download, MapPin, ChevronLeft, ChevronRight } from "lucide-react"
import { getItems, deleteItem, type SavedItem } from "@/lib/storage"
import { Button } from "@/components/ui/button"
import DownloadCarousel from "./download-carousel"
import { domToPng } from "modern-screenshot"

interface DataListProps {
  onBack: () => void
  initialItemId?: string | null
}

const ITEMS_PER_PAGE = 5

function getTimezoneByLocation(location?: string): string {
  if (!location) return "WIB"

  const locationLower = location.toLowerCase()

  // WIT (Waktu Indonesia Timur) - Papua, Maluku
  if (
    locationLower.includes("papua") ||
    locationLower.includes("maluku") ||
    locationLower.includes("ambon") ||
    locationLower.includes("jayapura") ||
    locationLower.includes("sorong") ||
    locationLower.includes("manokwari")
  ) {
    return "WIT"
  }

  // WITA (Waktu Indonesia Tengah) - Sulawesi, Bali, NTB, NTT, Kalimantan Timur/Utara
  if (
    locationLower.includes("bali") ||
    locationLower.includes("denpasar") ||
    locationLower.includes("sulawesi") ||
    locationLower.includes("makassar") ||
    locationLower.includes("manado") ||
    locationLower.includes("palu") ||
    locationLower.includes("kendari") ||
    locationLower.includes("gorontalo") ||
    locationLower.includes("lombok") ||
    locationLower.includes("mataram") ||
    locationLower.includes("sumbawa") ||
    locationLower.includes("flores") ||
    locationLower.includes("kupang") ||
    locationLower.includes("timor") ||
    locationLower.includes("balikpapan") ||
    locationLower.includes("samarinda") ||
    locationLower.includes("tarakan")
  ) {
    return "WITA"
  }

  // Default WIB (Waktu Indonesia Barat) - Jawa, Sumatra, Kalimantan Barat/Tengah/Selatan
  return "WIB"
}

function formatDateWithTimezone(dateString: string, location?: string): string {
  const timezone = getTimezoneByLocation(location)
  return `${dateString} ${timezone}`
}

export default function DataList({ onBack, initialItemId }: DataListProps) {
  const [items, setItems] = useState<SavedItem[]>([])
  const [selectedItem, setSelectedItem] = useState<SavedItem | null>(null)
  const [currentPage, setCurrentPage] = useState(1)

  useEffect(() => {
    const loadedItems = getItems()
    setItems(loadedItems)

    if (initialItemId) {
      const item = loadedItems.find((i) => i.id === initialItemId)
      if (item) {
        setSelectedItem(item)
      }
    }
  }, [initialItemId])

  const handleDelete = (id: string) => {
    if (confirm("Hapus data ini?")) {
      deleteItem(id)
      setItems(getItems())
      if (selectedItem?.id === id) {
        setSelectedItem(null)
      }
    }
  }

  const handleViewDetail = (item: SavedItem) => {
    setSelectedItem(item)
  }

  const handleDownload = async () => {
    const carousel = document.querySelector("[data-download-carousel]")
    if (!carousel) return

    try {
      const dataUrl = await domToPng(carousel as HTMLElement, {
        quality: 1,
        scale: 2,
        backgroundColor: "#0f172a",
        style: {
          padding: "24px",
        },
      })

      const link = document.createElement("a")
      link.download = `insats-${selectedItem?.id || Date.now()}.png`
      link.href = dataUrl
      link.click()
    } catch (err) {
      console.error("Download error:", err)
      alert("Gagal mengunduh gambar")
    }
  }

  const totalPages = Math.ceil(items.length / ITEMS_PER_PAGE)
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE
  const endIndex = startIndex + ITEMS_PER_PAGE
  const currentItems = items.slice(startIndex, endIndex)

  useEffect(() => {
    if (currentPage > totalPages && totalPages > 0) {
      setCurrentPage(totalPages)
    }
  }, [items.length, currentPage, totalPages])

  if (selectedItem) {
    const numericPrice = Number.parseInt(selectedItem.price.replace(/\D/g, ""))

    return (
      <div className="space-y-2 pb-32">
        <div className="h-[102px] flex items-center px-6 -mx-4 mb-4 bg-gradient-to-b from-orange-500/5 to-transparent">
          <button
            onClick={() => setSelectedItem(null)}
            className="flex items-center gap-3 text-slate-300 hover:text-orange-400 transition-colors"
          >
            <ArrowLeft className="w-6 h-6" />
            <span className="text-lg font-semibold">Kembali ke Daftar</span>
          </button>
        </div>

        <div className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 backdrop-blur-sm border border-primary/20 rounded-3xl p-1">
          <div data-download-carousel className="bg-slate-900 rounded-2xl">
            <DownloadCarousel
              image={selectedItem.image}
              productName={selectedItem.productName}
              category={selectedItem.category}
              price={selectedItem.price}
              sats={selectedItem.sats}
              location={selectedItem.location}
              date={selectedItem.date}
              currentPrice={numericPrice}
              timestamp={selectedItem.timestamp}
            />
          </div>

          <div className="flex gap-3 mt-3 px-2">
            <Button onClick={handleDownload} className="flex-1 bg-blue-600 hover:bg-blue-700 text-white">
              <Download className="w-4 h-4 mr-2" />
              Download
            </Button>
            <Button
              onClick={() => handleDelete(selectedItem.id)}
              className="flex-1 bg-red-600 hover:bg-red-700 text-white"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Hapus
            </Button>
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
          <span className="text-lg font-semibold">Kembali</span>
        </button>
      </div>

      <div className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 backdrop-blur-sm border border-primary/20 rounded-3xl p-6">
        <h2 className="text-2xl font-bold text-white mb-2">Data Tersimpan</h2>
        <p className="text-slate-400 text-sm mb-6">{items.length} data tersimpan</p>

        {items.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-slate-400">Belum ada data tersimpan</p>
          </div>
        ) : (
          <>
            <div className="space-y-3">
              {currentItems.map((item) => (
                <div
                  key={item.id}
                  className="bg-slate-700/50 rounded-lg p-4 border border-slate-600 hover:border-primary/50 transition-colors"
                >
                  <div className="flex gap-4">
                    <div className="w-20 h-20 rounded-lg overflow-hidden bg-slate-600 flex-shrink-0">
                      <img
                        src={item.image || "/placeholder.svg"}
                        alt="Product"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-white font-bold text-sm mb-1 truncate">{item.productName || "Produk"}</p>
                      <p className="text-slate-200 text-xs font-semibold mb-1">{item.price}</p>
                      <p className="text-primary text-xs font-medium mb-1">
                        ₿ {Math.round(item.sats).toLocaleString("id-ID")} sats
                      </p>
                      {item.location && (
                        <p className="text-slate-400 text-xs flex items-center gap-1 mb-1">
                          <MapPin size={10} />
                          {item.location}
                        </p>
                      )}
                      <p className="text-slate-400 text-xs">{formatDateWithTimezone(item.date, item.location)}</p>
                    </div>
                    <div className="flex flex-col gap-2">
                      <button
                        onClick={() => handleViewDetail(item)}
                        className="p-2 bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
                      >
                        <Eye className="w-4 h-4 text-white" />
                      </button>
                      <button
                        onClick={() => handleDelete(item.id)}
                        className="p-2 bg-red-600 hover:bg-red-700 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4 text-white" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {totalPages > 1 && (
              <div className="flex items-center justify-between mt-6 pt-4 border-t border-slate-700">
                <button
                  onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                  disabled={currentPage === 1}
                  className="flex items-center gap-2 px-4 py-2 bg-slate-700 hover:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span className="text-sm">Sebelumnya</span>
                </button>

                <div className="flex items-center gap-2">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                    <button
                      key={page}
                      onClick={() => setCurrentPage(page)}
                      className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors ${
                        currentPage === page
                          ? "bg-primary text-white"
                          : "bg-slate-700 text-slate-300 hover:bg-slate-600"
                      }`}
                    >
                      {page}
                    </button>
                  ))}
                </div>

                <button
                  onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
                  disabled={currentPage === totalPages}
                  className="flex items-center gap-2 px-4 py-2 bg-slate-700 hover:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors"
                >
                  <span className="text-sm">Selanjutnya</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
