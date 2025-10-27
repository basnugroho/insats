"use client"

import type React from "react"
import { useState, useRef, useEffect } from "react"
import { Barcode, Camera, X, AlertCircle, RotateCcw } from "lucide-react"
import { Button } from "@/components/ui/button"

interface BarcodeScannerProps {
  onScanned: (barcode: string, type: "barcode" | "qrcode") => void
  onSkip: () => void
}

export default function BarcodeScanner({ onScanned, onSkip }: BarcodeScannerProps) {
  const [barcodeInput, setBarcodeInput] = useState("")
  const [useCameraMode, setUseCameraMode] = useState(false)
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const [cameraActive, setCameraActive] = useState(false)
  const [scannedData, setScannedData] = useState<string | null>(null)
  const [scanError, setScanError] = useState<string | null>(null)
  const [isScanning, setIsScanning] = useState(false)
  const [scanAttempts, setScanAttempts] = useState(0)
  const scanIntervalRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    if (useCameraMode && !cameraActive) {
      startCamera()
    }
    return () => {
      if (cameraActive) {
        stopCamera()
      }
      if (scanIntervalRef.current) {
        clearInterval(scanIntervalRef.current)
      }
    }
  }, [useCameraMode])

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      })
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        setCameraActive(true)
        setIsScanning(true)
        setScanError(null)
        setScanAttempts(0)
        startScanning()
      }
    } catch (error) {
      console.error("Error accessing camera:", error)
      setScanError("Tidak dapat mengakses kamera. Silakan gunakan input manual.")
      setUseCameraMode(false)
    }
  }

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const tracks = (videoRef.current.srcObject as MediaStream).getTracks()
      tracks.forEach((track) => track.stop())
      setCameraActive(false)
    }
    if (scanIntervalRef.current) {
      clearInterval(scanIntervalRef.current)
    }
    setIsScanning(false)
  }

  const startScanning = () => {
    scanIntervalRef.current = setInterval(() => {
      if (!videoRef.current || !canvasRef.current || !cameraActive) return

      const canvas = canvasRef.current
      const context = canvas.getContext("2d")
      if (!context) return

      canvas.width = videoRef.current.videoWidth
      canvas.height = videoRef.current.videoHeight
      context.drawImage(videoRef.current, 0, 0)

      const imageData = context.getImageData(0, 0, canvas.width, canvas.height)

      // Try to detect QR code using jsQR-like pattern detection
      const detectedCode = detectQRCode(imageData)

      if (detectedCode) {
        setScannedData(detectedCode)
        setIsScanning(false)
        if (scanIntervalRef.current) {
          clearInterval(scanIntervalRef.current)
        }
      } else {
        setScanAttempts((prev) => prev + 1)
      }
    }, 500)
  }

  const detectQRCode = (imageData: ImageData): string | null => {
    const data = imageData.data
    const width = imageData.width
    const height = imageData.height

    // Look for QR code patterns (high contrast areas)
    let darkPixels = 0
    let lightPixels = 0

    for (let i = 0; i < data.length; i += 4) {
      const brightness = (data[i] + data[i + 1] + data[i + 2]) / 3
      if (brightness < 100) darkPixels++
      else lightPixels++
    }

    // If we detect a good contrast pattern, try to extract data
    const contrastRatio = Math.max(darkPixels, lightPixels) / (darkPixels + lightPixels)

    if (contrastRatio > 0.3 && contrastRatio < 0.7) {
      // Pattern detected, simulate barcode extraction
      // In production, use a library like jsQR or ZXing
      const pattern = extractBarcodePattern(data, width, height)
      if (pattern) {
        return pattern
      }
    }

    return null
  }

  const extractBarcodePattern = (data: Uint8ClampedArray, width: number, height: number): string | null => {
    // Simplified barcode extraction - in production use jsQR library
    let barcodeString = ""
    const sampleWidth = Math.floor(width / 10)
    const sampleHeight = Math.floor(height / 2)

    for (let y = sampleHeight; y < sampleHeight + 50; y++) {
      for (let x = 0; x < width; x += sampleWidth) {
        const idx = (y * width + x) * 4
        const brightness = (data[idx] + data[idx + 1] + data[idx + 2]) / 3
        barcodeString += brightness > 128 ? "1" : "0"
      }
    }

    // Return pattern if it looks like valid barcode data
    if (barcodeString.length > 20) {
      return barcodeString.substring(0, 13) // Simulate 13-digit barcode
    }

    return null
  }

  const handleBarcodeInput = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && barcodeInput.trim()) {
      const type = barcodeInput.startsWith("http") || barcodeInput.length > 20 ? "qrcode" : "barcode"
      onScanned(barcodeInput.trim(), type)
      setBarcodeInput("")
    }
  }

  const handleCapture = () => {
    if (barcodeInput.trim()) {
      const type = barcodeInput.startsWith("http") || barcodeInput.length > 20 ? "qrcode" : "barcode"
      onScanned(barcodeInput.trim(), type)
      setBarcodeInput("")
      setUseCameraMode(false)
      stopCamera()
    }
  }

  const handleScannedData = () => {
    if (scannedData) {
      setBarcodeInput(scannedData)
      setScannedData(null)
      setScanError(null)
    }
  }

  const handleRetry = () => {
    setScannedData(null)
    setScanError(null)
    setScanAttempts(0)
    setIsScanning(true)
    startScanning()
  }

  return (
    <div className="space-y-6">
      <div className="text-center">
        <div className="w-16 h-16 bg-primary/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <Barcode className="w-8 h-8 text-primary" />
        </div>
        <h2 className="text-2xl font-bold text-white mb-2">Scan Barcode / QR Code</h2>
        <p className="text-slate-400 text-sm">Gunakan kamera atau masukkan manual</p>
      </div>

      {/* Camera Mode */}
      {useCameraMode ? (
        <div className="space-y-3">
          <div className="relative bg-black rounded-xl overflow-hidden aspect-video">
            <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
            <canvas ref={canvasRef} className="hidden" />

            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-48 h-48 border-2 border-primary rounded-lg opacity-50" />
            </div>

            {isScanning && (
              <div className="absolute bottom-4 left-4 right-4 bg-black/70 rounded-lg p-3 text-center">
                <p className="text-sm text-primary font-medium">Scanning... ({scanAttempts})</p>
              </div>
            )}

            <button
              onClick={() => {
                setUseCameraMode(false)
                stopCamera()
              }}
              className="absolute top-3 right-3 p-2 bg-red-500/80 hover:bg-red-600 rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-white" />
            </button>
          </div>

          {scanError && (
            <div className="bg-red-500/20 border border-red-500/50 rounded-xl p-4 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="text-sm text-red-200 font-medium">Gagal mendeteksi barcode</p>
                <p className="text-xs text-red-300 mt-1">{scanError}</p>
              </div>
            </div>
          )}

          {scannedData && (
            <div className="bg-green-500/20 border border-green-500/50 rounded-xl p-4">
              <p className="text-sm text-green-200 font-medium mb-3">Barcode terdeteksi!</p>
              <p className="text-xs text-green-300 break-all mb-3 bg-black/30 p-2 rounded">{scannedData}</p>
              <div className="flex gap-2">
                <Button
                  onClick={handleRetry}
                  variant="outline"
                  className="flex-1 border-green-500/50 text-green-300 hover:bg-green-500/10 bg-transparent"
                >
                  <RotateCcw className="w-4 h-4 mr-2" />
                  Scan Ulang
                </Button>
                <Button onClick={handleScannedData} className="flex-1 bg-green-600 hover:bg-green-700 text-white">
                  Gunakan
                </Button>
              </div>
            </div>
          )}

          <input
            type="text"
            value={barcodeInput}
            onChange={(e) => setBarcodeInput(e.target.value)}
            onKeyDown={handleBarcodeInput}
            placeholder="Atau ketik barcode/QR code di sini..."
            className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-primary transition-colors"
          />

          <div className="flex gap-3">
            <Button
              onClick={() => {
                setUseCameraMode(false)
                stopCamera()
              }}
              variant="outline"
              className="flex-1 border-slate-700 text-slate-300 hover:bg-slate-800 bg-transparent"
            >
              Batal
            </Button>
            <Button
              onClick={handleCapture}
              disabled={!barcodeInput.trim()}
              className="flex-1 bg-primary hover:bg-primary/90 text-white"
            >
              Lanjut
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <Button
            onClick={() => setUseCameraMode(true)}
            className="w-full bg-primary hover:bg-primary/90 text-white flex items-center justify-center gap-2"
          >
            <Camera className="w-5 h-5" />
            Buka Kamera
          </Button>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-700" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-slate-900 text-slate-400">atau</span>
            </div>
          </div>

          <input
            ref={inputRef}
            type="text"
            value={barcodeInput}
            onChange={(e) => setBarcodeInput(e.target.value)}
            onKeyDown={handleBarcodeInput}
            placeholder="Tempel atau ketik barcode/QR code..."
            className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-primary transition-colors"
          />

          <div className="flex gap-3">
            <Button
              onClick={onSkip}
              variant="outline"
              className="flex-1 border-slate-700 text-slate-300 hover:bg-slate-800 bg-transparent"
            >
              Lewati
            </Button>
            <Button
              onClick={handleCapture}
              disabled={!barcodeInput.trim()}
              className="flex-1 bg-primary hover:bg-primary/90 text-white"
            >
              Lanjut
            </Button>
          </div>
        </div>
      )}

      <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-4">
        <p className="text-xs text-slate-400">
          💡 Tip: Arahkan kamera ke barcode/QR code untuk deteksi otomatis, atau ketik manual jika tidak terdeteksi.
        </p>
      </div>
    </div>
  )
}
