"use client"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"

interface ImageEditorProps {
  image: string
  detectedPrice: string
  satsAmount: string
  onSave: (editedImage: string) => void
  onBack: () => void
}

export default function ImageEditor({ image, detectedPrice, satsAmount, onSave, onBack }: ImageEditorProps) {
  const handleSave = () => {
    onSave(image)
  }

  return (
    <div className="w-full max-w-md">
      <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl shadow-2xl overflow-hidden border border-primary/30">
        <div className="p-6">
          <div className="flex items-center gap-2 mb-6">
            <button onClick={onBack} className="p-2 hover:bg-slate-700 rounded-lg transition-colors">
              <ArrowLeft size={24} className="text-slate-300" />
            </button>
            <h2 className="text-2xl font-bold text-white">Pratinjau Foto</h2>
          </div>

          <div className="space-y-6">
            {/* Image Preview */}
            <div className="relative rounded-lg overflow-hidden bg-slate-700">
              <img src={image || "/placeholder.svg"} alt="Preview" className="w-full h-auto" />
            </div>

            {/* Price Info */}
            <div className="bg-primary/20 border border-primary/40 rounded-lg p-4 space-y-4">
              <div>
                <p className="text-xs text-slate-300 mb-1">Harga Terdeteksi:</p>
                <p className="text-2xl font-bold text-white">{detectedPrice}</p>
              </div>
              <div className="border-t border-primary/30 pt-4">
                <p className="text-xs text-slate-300 mb-1">Konversi Bitcoin (Sats):</p>
                <p className="text-2xl font-bold text-primary">₿ {satsAmount}</p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3">
              <Button
                onClick={onBack}
                variant="outline"
                className="flex-1 bg-transparent border-slate-600 text-slate-300 hover:bg-slate-700"
              >
                Batal
              </Button>
              <Button onClick={handleSave} className="flex-1 bg-primary hover:bg-primary/90 text-white">
                Lanjut
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
