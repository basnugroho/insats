"use client"

import type React from "react"

import { useState } from "react"
import { ArrowLeft, Upload } from "lucide-react"
import ImagePreview from "@/components/image-preview"
import ImageEditor from "@/components/image-editor"
import ProductForm from "@/components/product-form"
import UploadSuccess from "@/components/upload-success"

interface UploadFotoProps {
  onBack: () => void
  onNavigateToData: (savedItemId: string) => void
}

export default function UploadFoto({ onBack, onNavigateToData }: UploadFotoProps) {
  const [step, setStep] = useState<"upload" | "preview" | "editor" | "form" | "success">("upload")
  const [uploadedImage, setUploadedImage] = useState<string | null>(null)
  const [detectedPrice, setDetectedPrice] = useState<string | null>(null)
  const [satsAmount, setSatsAmount] = useState<string | null>(null)
  const [editedImage, setEditedImage] = useState<string | null>(null)
  const [uploadedData, setUploadedData] = useState<any>(null)

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (event) => {
        const result = event.target?.result as string
        setUploadedImage(result)
        setStep("preview")
      }
      reader.readAsDataURL(file)
    }
  }

  const handlePriceDetected = (price: string, sats: string) => {
    setDetectedPrice(price)
    setSatsAmount(sats)
    setStep("editor")
  }

  const handleImageEdited = (edited: string) => {
    setEditedImage(edited)
    setStep("form")
  }

  const handleFormSubmit = async (formData: any) => {
    try {
      const response = await fetch("/api/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      })

      if (!response.ok) throw new Error("Upload failed")

      const result = await response.json()
      setUploadedData(result)
      setStep("success")
      onNavigateToData(result.savedItemId)
    } catch (error) {
      console.error("Upload error:", error)
      alert("Gagal mengunggah data. Silakan coba lagi.")
    }
  }

  const handleReset = () => {
    setUploadedImage(null)
    setDetectedPrice(null)
    setSatsAmount(null)
    setEditedImage(null)
    setUploadedData(null)
    setStep("upload")
  }

  return (
    <div className="space-y-4">
      <div className="h-[102px] flex items-center px-6 -mx-4 bg-gradient-to-b from-orange-500/5 to-transparent">
        <button
          onClick={onBack}
          className="flex items-center gap-3 text-slate-300 hover:text-orange-400 transition-colors"
        >
          <ArrowLeft className="w-6 h-6" />
          <span className="text-lg font-semibold">Kembali</span>
        </button>
      </div>

      {/* Content */}
      {step === "upload" && (
        <div className="space-y-6">
          <div className="text-center">
            <div className="w-16 h-16 bg-primary/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Upload className="w-8 h-8 text-primary" />
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">Upload Foto</h2>
            <p className="text-slate-400 text-sm">Pilih foto dari galeri atau file manager</p>
          </div>

          <label className="block">
            <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
            <div className="border-2 border-dashed border-primary/30 rounded-2xl p-8 text-center cursor-pointer hover:border-primary/60 transition-colors">
              <Upload className="w-12 h-12 text-primary/50 mx-auto mb-3" />
              <p className="text-white font-medium mb-1">Klik untuk pilih foto</p>
              <p className="text-slate-400 text-sm">Pilih dari galeri atau file manager</p>
            </div>
          </label>
        </div>
      )}

      {step === "preview" && uploadedImage && (
        <ImagePreview
          image={uploadedImage}
          onPriceDetected={handlePriceDetected}
          onBack={() => setStep("upload")}
          onNavigateToData={onNavigateToData}
        />
      )}

      {step === "editor" && uploadedImage && detectedPrice && satsAmount && (
        <ImageEditor
          image={uploadedImage}
          detectedPrice={detectedPrice}
          satsAmount={satsAmount}
          onSave={handleImageEdited}
          onBack={() => setStep("preview")}
        />
      )}

      {step === "form" && editedImage && detectedPrice && (
        <ProductForm
          editedImage={editedImage}
          detectedPrice={detectedPrice}
          onSubmit={handleFormSubmit}
          onBack={() => setStep("editor")}
        />
      )}

      {step === "success" && uploadedData && <UploadSuccess data={uploadedData} onReset={handleReset} />}
    </div>
  )
}
