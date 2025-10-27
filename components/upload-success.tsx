"use client"

import { Button } from "@/components/ui/button"
import { CheckCircle, MapPin, DollarSign, Bitcoin } from "lucide-react"

interface UploadSuccessProps {
  data: any
  onReset: () => void
}

export default function UploadSuccess({ data, onReset }: UploadSuccessProps) {
  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("id-ID", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  return (
    <div className="w-full max-w-md">
      <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
        <div className="p-6">
          {/* Success Icon */}
          <div className="flex justify-center mb-6">
            <div className="bg-green-100 rounded-full p-4">
              <CheckCircle size={48} className="text-green-600" />
            </div>
          </div>

          <h2 className="text-2xl font-bold text-slate-900 text-center mb-2">Data Berhasil Diunggah</h2>
          <p className="text-slate-600 text-center mb-6">Produk Anda telah disimpan dengan sukses</p>

          {/* Upload Details */}
          <div className="space-y-4 mb-6">
            {/* Product Info */}
            <div className="bg-slate-50 rounded-lg p-4">
              <p className="text-xs text-slate-600 mb-1">Nama Produk</p>
              <p className="text-lg font-semibold text-slate-900">{data.productName}</p>
            </div>

            {/* Category */}
            <div className="bg-slate-50 rounded-lg p-4">
              <p className="text-xs text-slate-600 mb-1">Kategori</p>
              <p className="text-lg font-semibold text-slate-900 capitalize">{data.category}</p>
            </div>

            {/* Price Info */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <DollarSign size={16} className="text-orange-600" />
                  <p className="text-xs text-slate-600">Harga</p>
                </div>
                <p className="text-sm font-bold text-slate-900">{data.detectedPrice}</p>
              </div>

              <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Bitcoin size={16} className="text-orange-600" />
                  <p className="text-xs text-slate-600">Bitcoin</p>
                </div>
                <p className="text-sm font-bold text-slate-900">₿ {data.satsAmount}</p>
              </div>
            </div>

            {/* Location Info */}
            {data.includeLocation && data.latitude && data.longitude && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <MapPin size={16} className="text-blue-600" />
                  <p className="text-xs text-slate-600">Lokasi</p>
                </div>
                <p className="text-sm font-mono text-slate-900">
                  {data.latitude.toFixed(4)}, {data.longitude.toFixed(4)}
                </p>
                {data.locationName && <p className="text-sm text-slate-600 mt-1">{data.locationName}</p>}
              </div>
            )}

            {/* SKU */}
            {data.sku && (
              <div className="bg-slate-50 rounded-lg p-4">
                <p className="text-xs text-slate-600 mb-1">SKU / Barcode</p>
                <p className="text-sm font-mono text-slate-900">{data.sku}</p>
              </div>
            )}

            {/* Timestamp */}
            <div className="bg-slate-50 rounded-lg p-4">
              <p className="text-xs text-slate-600 mb-1">Waktu Upload</p>
              <p className="text-sm text-slate-900">{formatDate(data.timestamp)}</p>
            </div>
          </div>

          {/* Action Button */}
          <Button onClick={onReset} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3">
            Scan Produk Lagi
          </Button>
        </div>
      </div>
    </div>
  )
}
