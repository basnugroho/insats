"use client"
import { useRef, useState, useEffect } from "react"
import { Camera, X, RefreshCw } from "lucide-react"

interface CameraCaptureProps {
  onCapture: (image: string) => void
}

export default function CameraCapture({ onCapture }: CameraCaptureProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    startCamera()
    return () => {
      stopCamera()
    }
  }, [])

  const startCamera = async () => {
    try {
      console.log("[v0] Starting camera...")
      setError(null)
      setIsLoading(true)

      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error("Browser tidak mendukung akses kamera")
      }

      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error("Timeout: Kamera tidak merespon")), 10000)
      })

      const streamPromise = navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: "environment",
          width: { ideal: 1920 },
          height: { ideal: 1080 },
        },
        audio: false,
      })

      const stream = (await Promise.race([streamPromise, timeoutPromise])) as MediaStream

      console.log("[v0] Camera stream obtained:", stream)
      streamRef.current = stream

      if (videoRef.current) {
        videoRef.current.srcObject = stream

        await new Promise<void>((resolve, reject) => {
          const video = videoRef.current!
          const timeout = setTimeout(() => {
            reject(new Error("Timeout: Video tidak dapat dimuat"))
          }, 5000)

          const onLoadedMetadata = () => {
            console.log("[v0] Video metadata loaded")
            clearTimeout(timeout)
            video.removeEventListener("loadedmetadata", onLoadedMetadata)
            video.removeEventListener("error", onError)
            resolve()
          }

          const onError = (e: Event) => {
            console.error("[v0] Video error:", e)
            clearTimeout(timeout)
            video.removeEventListener("loadedmetadata", onLoadedMetadata)
            video.removeEventListener("error", onError)
            reject(new Error("Video gagal dimuat"))
          }

          video.addEventListener("loadedmetadata", onLoadedMetadata)
          video.addEventListener("error", onError)
        })

        try {
          await videoRef.current.play()
          console.log("[v0] Video playing successfully")
          setIsLoading(false)
        } catch (playErr) {
          console.error("[v0] Video play error:", playErr)
          throw new Error("Video tidak dapat diputar. Coba refresh halaman.")
        }
      }
    } catch (err: any) {
      console.error("[v0] Camera error:", err)
      setIsLoading(false)

      if (err.name === "NotAllowedError" || err.name === "PermissionDeniedError") {
        setError("Akses kamera ditolak. Izinkan akses kamera di pengaturan browser.")
      } else if (err.name === "NotFoundError" || err.name === "DevicesNotFoundError") {
        setError("Kamera tidak ditemukan. Pastikan device memiliki kamera.")
      } else if (err.name === "NotReadableError" || err.name === "TrackStartError") {
        setError("Kamera sedang digunakan aplikasi lain.")
      } else {
        setError(`Tidak dapat mengakses kamera: ${err.message}`)
      }
    }
  }

  const capturePhoto = () => {
    console.log("[v0] Capturing photo...")
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current
      const canvas = canvasRef.current

      canvas.width = video.videoWidth || 1920
      canvas.height = video.videoHeight || 1080

      const context = canvas.getContext("2d")
      if (context) {
        context.drawImage(video, 0, 0, canvas.width, canvas.height)

        const imageData = canvas.toDataURL("image/jpeg", 0.9)
        console.log("[v0] Photo captured, size:", imageData.length)

        onCapture(imageData)
        stopCamera()
      }
    }
  }

  const stopCamera = () => {
    console.log("[v0] Stopping camera...")
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => {
        track.stop()
        console.log("[v0] Track stopped:", track.kind)
      })
      streamRef.current = null
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null
    }
  }

  return (
    <div className="w-full">
      <div className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 backdrop-blur-sm rounded-3xl overflow-hidden border border-primary/20 shadow-2xl">
        {isLoading ? (
          <div className="p-8 text-center aspect-[3/4] flex flex-col items-center justify-center">
            <div className="w-20 h-20 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse">
              <Camera className="w-10 h-10 text-primary" />
            </div>
            <p className="text-slate-300 text-sm">Memuat kamera...</p>
            <p className="text-slate-400 text-xs mt-2">Izinkan akses kamera jika diminta</p>
          </div>
        ) : error ? (
          <div className="p-8 space-y-6 aspect-[3/4] flex flex-col items-center justify-center">
            <div className="text-center">
              <div className="w-20 h-20 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <X className="w-10 h-10 text-red-400" />
              </div>
              <p className="text-red-400 text-sm mb-2 font-medium">{error}</p>
            </div>

            <button
              onClick={startCamera}
              className="w-full bg-primary hover:bg-primary/90 text-white font-semibold py-4 px-6 rounded-2xl flex items-center justify-center gap-3 transition-all duration-300 active:scale-98 shadow-lg shadow-primary/30"
            >
              <RefreshCw size={24} strokeWidth={2.5} />
              <span className="text-base">Coba Lagi</span>
            </button>
          </div>
        ) : (
          <div className="relative">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full aspect-[3/4] object-cover bg-black rounded-t-3xl"
            />

            <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-slate-900 to-transparent">
              <div className="flex items-center justify-center gap-4">
                <button
                  onClick={stopCamera}
                  className="w-14 h-14 bg-slate-700/80 backdrop-blur-sm hover:bg-slate-600/80 rounded-2xl flex items-center justify-center transition-all duration-300 active:scale-95 border border-slate-600"
                >
                  <X size={24} className="text-white" strokeWidth={2.5} />
                </button>

                <button
                  onClick={capturePhoto}
                  className="w-20 h-20 bg-primary hover:bg-primary/90 rounded-full flex items-center justify-center transition-all duration-300 active:scale-95 shadow-2xl shadow-primary/50 ring-4 ring-white/20"
                >
                  <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center">
                    <Camera size={32} className="text-primary" strokeWidth={2.5} />
                  </div>
                </button>

                <div className="w-14 h-14" />
              </div>
            </div>
          </div>
        )}
      </div>

      <canvas ref={canvasRef} className="hidden" />
    </div>
  )
}
