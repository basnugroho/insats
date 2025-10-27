"use client"

import { useState, useEffect } from "react"
import UploadFoto from "@/components/upload-foto"
import CameraCapturePage from "@/components/camera-capture-page"
import DataList from "@/components/data-list"
import Settings from "@/components/settings"
import Calculator from "@/components/calculator"
import BtcRateCard from "@/components/btc-rate-card"
import SplashScreen from "@/components/splash-screen"
import TabBar from "@/components/tab-bar"

export default function Home() {
  const [showSplash, setShowSplash] = useState(true)
  const [currentMenu, setCurrentMenu] = useState<"home" | "camera" | "upload" | "data" | "settings" | "calculator">(
    "home",
  )
  const [savedItemId, setSavedItemId] = useState<string | null>(null)
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    const checkMobile = () => {
      const userAgent = navigator.userAgent.toLowerCase()
      const isMobileDevice = /android|webos|iphone|ipad|ipod|blackberry|iemobile|opera mini/i.test(userAgent)
      const isSmallScreen = window.innerWidth < 768
      setIsMobile(isMobileDevice || isSmallScreen)
    }

    checkMobile()
    window.addEventListener("resize", checkMobile)
    return () => window.removeEventListener("resize", checkMobile)
  }, [])

  const handleReset = () => {
    setCurrentMenu("home")
    setSavedItemId(null)
  }

  const handleNavigateToData = (itemId: string) => {
    setSavedItemId(itemId)
    setCurrentMenu("data")
  }

  if (showSplash) {
    return <SplashScreen onComplete={() => setShowSplash(false)} />
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-950 via-orange-950/20 to-slate-950">
      <div className="flex flex-col min-h-screen pb-32">
        <div className="pt-safe-area-inset-top">
          {currentMenu === "home" && (
            <div className="h-[102px] flex items-center justify-center px-6 bg-gradient-to-b from-orange-500/5 to-transparent">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl flex items-center justify-center shadow-lg shadow-orange-500/40 ring-2 ring-orange-400/30">
                  <span className="text-white font-bold text-2xl">₿</span>
                </div>
                <h1 className="text-4xl font-bold bg-gradient-to-r from-orange-400 via-orange-500 to-orange-400 bg-clip-text text-transparent drop-shadow-lg">
                  InSats
                </h1>
              </div>
            </div>
          )}
        </div>

        <div className="flex-1 overflow-y-auto px-4">
          <div className="w-full max-w-md mx-auto">
            {currentMenu === "home" && (
              <div className="space-y-4 pb-4">
                <BtcRateCard />
                <div className="bg-gradient-to-br from-slate-800/60 to-slate-900/60 backdrop-blur-sm border border-orange-500/20 rounded-2xl p-5 shadow-lg shadow-orange-500/5">
                  <h3 className="text-base font-semibold text-orange-400 mb-4">Kalkulator Konversi</h3>
                  <Calculator onBack={() => {}} />
                </div>
              </div>
            )}

            {currentMenu === "camera" && (
              <CameraCapturePage onBack={handleReset} onNavigateToData={handleNavigateToData} />
            )}
            {currentMenu === "upload" && <UploadFoto onBack={handleReset} onNavigateToData={handleNavigateToData} />}
            {currentMenu === "data" && <DataList onBack={handleReset} initialItemId={savedItemId} />}
            {currentMenu === "settings" && <Settings onBack={handleReset} />}
            {currentMenu === "calculator" && <Calculator onBack={handleReset} />}
          </div>
        </div>

        <div className="fixed bottom-[84px] left-0 right-0 h-24 bg-gradient-to-t from-slate-950 via-slate-950/80 to-transparent pointer-events-none z-40" />

        <TabBar activeTab={currentMenu} onTabChange={setCurrentMenu} isMobile={isMobile} />
      </div>
    </main>
  )
}
