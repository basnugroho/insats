"use client"

import { Home, Camera, Upload, Database, Settings } from "lucide-react"

interface TabBarProps {
  activeTab: "home" | "camera" | "upload" | "data" | "calculator" | "settings"
  onTabChange: (tab: "home" | "camera" | "upload" | "data" | "calculator" | "settings") => void
  isMobile: boolean
}

export default function TabBar({ activeTab, onTabChange, isMobile }: TabBarProps) {
  const tabs = [
    { id: "home" as const, icon: Home, label: "Beranda" },
    { id: "upload" as const, icon: Upload, label: "Upload" },
    { id: "camera" as const, icon: Camera, label: "Camera", isCenter: true },
    { id: "data" as const, icon: Database, label: "Data" },
    { id: "settings" as const, icon: Settings, label: "Pengaturan" },
  ]

  return (
    <div className="fixed bottom-0 left-0 right-0 backdrop-blur-xl bg-slate-950/80 safe-area-inset-bottom z-50 shadow-2xl">
      {/* Tab bar (50pt) */}
      <div className="h-[50px] flex items-center justify-around px-2">
        {tabs.map((tab) => {
          const Icon = tab.icon
          const isActive = activeTab === tab.id
          const isCenter = tab.isCenter
          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`flex flex-col items-center justify-center gap-1 px-3 py-1 rounded-xl transition-all duration-200 ${
                isCenter
                  ? isActive
                    ? "text-orange-500 scale-110 bg-orange-500/10"
                    : "text-slate-300 hover:text-white hover:bg-slate-800/50 active:scale-105"
                  : isActive
                    ? "text-orange-500 bg-orange-500/10"
                    : "text-slate-400 hover:text-slate-300 hover:bg-slate-800/50 active:scale-95"
              }`}
            >
              <Icon className={`${isCenter ? "w-7 h-7" : "w-6 h-6"}`} strokeWidth={isActive ? 2.5 : 2} />
              <span className={`text-[10px] font-medium ${isActive ? "font-semibold" : ""}`}>{tab.label}</span>
            </button>
          )
        })}
      </div>
      {/* Home indicator (34pt) */}
      <div className="h-[34px] flex items-center justify-center">
        <div className="w-32 h-1 bg-slate-700 rounded-full" />
      </div>
    </div>
  )
}
