"use client"
import { useState } from "react"
import { ArrowLeft } from "lucide-react"
import CameraCapture from "@/components/camera-capture"
import ImagePreview from "@/components/image-preview"

interface FotoBarangProps {
  onBack: () => void
  onNavigateToData: (savedItemId: string) => void
}

export default function FotoBarang({ onBack, onNavigateToData }: FotoBarangProps) {
  const [step, setStep] = useState<"camera" | "preview">("camera")
  const [capturedImage, setCapturedImage] = useState<string | null>(null)

  const handleImageCapture = (image: string) => {
    setCapturedImage(image)
    setStep("preview")
  }

  const handleNavigateToDataWithItem = (savedItemId: string) => {
    onNavigateToData(savedItemId)
  }

  return (
    <div className="space-y-4">
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-slate-400 hover:text-primary transition-colors mb-4"
      >
        <ArrowLeft className="w-5 h-5" />
        <span className="text-sm font-medium">Kembali</span>
      </button>

      {step === "camera" && <CameraCapture onCapture={handleImageCapture} />}

      {step === "preview" && capturedImage && (
        <ImagePreview
          image={capturedImage}
          onBack={() => setStep("camera")}
          onNavigateToData={handleNavigateToDataWithItem}
        />
      )}
    </div>
  )
}
