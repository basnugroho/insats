"use client"
import { useState, useRef, useEffect } from "react"
import { ArrowLeft, Camera, X } from "lucide-react"
import ImagePreview from "@/components/image-preview"
import ImageEditor from "@/components/image-editor"
import ProductForm from "@/components/product-form"
import UploadSuccess from "@/components/upload-success"
import { Button } from "@/components/ui/button"

interface CameraCapturePageProps {
  onBack: () => void
  onNavigateToData: (savedItemId: string) => void
}

export default function CameraCapturePage({ onBack, onNavigateToData }: CameraCapturePageProps) {
  const [step, setStep] = useState<"permission" | "camera" | "preview" | "editor" | "form" | "success">("permission")
  const [uploadedImage, setUploadedImage] = useState<string | null>(null)
  const [detectedPrice, setDetectedPrice] = useState<string | null>(null)
  const [satsAmount, setSatsAmount] = useState<string | null>(null)
  const [editedImage, setEditedImage] = useState<string | null>(null)
  const [uploadedData, setUploadedData] = useState<any>(null)
  const [stream, setStream] = useState<MediaStream | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [isCameraReady, setIsCameraReady] = useState(false)

  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    setError(null)
  }, [])

  useEffect(() => {
    return () => {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop())
      }
    }
  }, [stream])

  useEffect(() => {
    if (step === "camera" && !stream && !isLoading) {
      initializeCamera()
    }
  }, [step])

  const initializeCamera = async () => {
    console.log("[v0] Initializing camera...")
    setIsLoading(true)
    setError(null)
    setIsCameraReady(false)

    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: "environment",
          width: { ideal: 1920 },
          height: { ideal: 1080 },
        },
      })

      console.log("[v0] Camera stream obtained")
      setStream(mediaStream)

      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream
          console.log("[v0] Stream assigned to video element")

          const timeoutId = setTimeout(() => {
            console.log("[v0] Timeout: forcing camera ready state")
            setIsCameraReady(true)
            setIsLoading(false)
          }, 3000)

          videoRef.current.onloadedmetadata = () => {
            clearTimeout(timeoutId)
            console.log("[v0] Video metadata loaded")

            videoRef.current
              ?.play()
              .then(() => {
                console.log("[v0] Video playing")
                setIsCameraReady(true)
                setIsLoading(false)
              })
              .catch((err) => {
                console.error("[v0] Video play error:", err)
                setError("Gagal memutar video kamera")
                setIsLoading(false)
                setStep("permission")
              })
          }
        } else {
          console.error("[v0] Video ref not available")
          setError("Gagal menginisialisasi kamera")
          setIsLoading(false)
          setStep("permission")
        }
      }, 100)
    } catch (err: any) {
      console.error("[v0] Camera error:", err)
      setIsLoading(false)
      setStep("permission")

      if (err.name === "NotAllowedError" || err.name === "PermissionDeniedError") {
        setError("Izin kamera ditolak. Silakan izinkan akses kamera di pengaturan browser Anda.")
      } else if (err.name === "NotFoundError") {
        setError("Kamera tidak ditemukan di perangkat Anda.")
      } else {
        setError("Gagal mengakses kamera. Pastikan browser Anda mendukung akses kamera.")
      }
    }
  }

  const handleRequestCamera = async () => {
    console.log("[v0] Requesting camera permission...")
    setError(null)
    setStep("camera")
  }

  const handleCapture = () => {
    console.log("[v0] Capturing photo...")

    if (!videoRef.current || !canvasRef.current) {
      console.error("[v0] Video or canvas ref not available")
      return
    }

    const video = videoRef.current
    const canvas = canvasRef.current

    canvas.width = video.videoWidth
    canvas.height = video.videoHeight

    const ctx = canvas.getContext("2d")
    if (!ctx) {
      console.error("[v0] Canvas context not available")
      return
    }

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height)

    const imageData = canvas.toDataURL("image/jpeg", 0.9)
    console.log("[v0] Photo captured, size:", imageData.length)

    setUploadedImage(imageData)

    if (stream) {
      stream.getTracks().forEach((track) => track.stop())
      setStream(null)
    }

    setStep("preview")
  }

  const handleCancelCamera = () => {
    console.log("[v0] Canceling camera...")

    if (stream) {
      stream.getTracks().forEach((track) => track.stop())
      setStream(null)
    }

    onBack()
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
    setError(null)
    setStep("permission")
  }

  return (
    <div className="space-y-4">
      <div className="h-[102px] flex items-center px-6 -mx-4 bg-gradient-to-b from-orange-500/5 to-transparent">
        <button
          onClick={step === "camera" ? handleCancelCamera : onBack}
          className="flex items-center gap-3 text-slate-300 hover:text-orange-400 transition-colors"
        >
          <ArrowLeft className="w-6 h-6" />
          <span className="text-lg font-semibold">Kembali</span>
        </button>
      </div>

      {/* Permission Request Screen */}
      {step === "permission" && (
        <div className="space-y-6">
          <div className="text-center">
            <div className="w-16 h-16 bg-primary/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Camera className="w-8 h-8 text-primary" />
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">Ambil Foto</h2>
            <p className="text-slate-400 text-sm mb-6">Aplikasi memerlukan izin untuk mengakses kamera Anda</p>
          </div>

          {error && (
            <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 text-center">
              <p className="text-red-400 text-sm">{error}</p>
            </div>
          )}

          <Button
            onClick={handleRequestCamera}
            className="w-full bg-primary hover:bg-primary/90 text-white py-6 rounded-xl text-lg font-semibold"
          >
            Izinkan Akses Kamera
          </Button>

          <div className="bg-slate-800/50 rounded-xl p-4">
            <p className="text-slate-400 text-xs text-center">
              Kami memerlukan akses kamera untuk mengambil foto produk. Foto tidak akan disimpan tanpa izin Anda.
            </p>
          </div>
        </div>
      )}

      {/* Camera View */}
      {step === "camera" && (
        <div className="space-y-4">
          <div className="relative rounded-2xl overflow-hidden bg-black aspect-[3/4]">
            {isLoading && (
              <div className="absolute inset-0 flex items-center justify-center bg-black z-10">
                <div className="text-center">
                  <div className="w-16 h-16 bg-primary/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <Camera className="w-8 h-8 text-primary animate-pulse" />
                  </div>
                  <p className="text-white text-sm">Memuat kamera...</p>
                </div>
              </div>
            )}

            <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />

            {isCameraReady && (
              <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black/80 to-transparent">
                <div className="flex items-center justify-center gap-4">
                  <Button
                    onClick={handleCancelCamera}
                    variant="outline"
                    size="icon"
                    className="w-12 h-12 rounded-full border-2 border-white/30 bg-black/50"
                  >
                    <X className="w-6 h-6 text-white" />
                  </Button>

                  <Button
                    onClick={handleCapture}
                    size="icon"
                    className="w-16 h-16 rounded-full bg-white hover:bg-white/90"
                  >
                    <Camera className="w-8 h-8 text-black" />
                  </Button>
                </div>
              </div>
            )}
          </div>

          {isCameraReady && (
            <p className="text-center text-slate-400 text-sm">Pastikan harga produk terlihat jelas dalam frame</p>
          )}
        </div>
      )}

      {/* Hidden canvas for capturing */}
      <canvas ref={canvasRef} className="hidden" />

      {/* Preview and other steps */}
      {step === "preview" && uploadedImage && (
        <ImagePreview
          image={uploadedImage}
          onPriceDetected={handlePriceDetected}
          onBack={() => setStep("permission")}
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
