"use client"

import { useState, useEffect } from "react"
import { Loader2, Bitcoin, DollarSign, Coins, Banknote } from "lucide-react"
import { Input } from "@/components/ui/input"

interface CalculatorProps {
  onBack: () => void
}

function formatNumber(value: string, decimals?: number): string {
  if (!value || value === "") return ""
  const num = Number.parseFloat(value)
  if (isNaN(num)) return ""

  if (decimals !== undefined) {
    return num.toLocaleString("id-ID", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    })
  }
  return num.toLocaleString("id-ID")
}

export default function Calculator({ onBack }: CalculatorProps) {
  const [satsValue, setSatsValue] = useState("")
  const [usdValue, setUsdValue] = useState("")
  const [btcValue, setBtcValue] = useState("")
  const [idrValue, setIdrValue] = useState("")
  const [btcRate, setBtcRate] = useState<number>(0)
  const [btcRateUsd, setBtcRateUsd] = useState<number>(0)
  const [isLoading, setIsLoading] = useState(true)
  const [lastChanged, setLastChanged] = useState<"sats" | "usd" | "btc" | "idr" | null>(null)

  useEffect(() => {
    const fetchRates = async () => {
      try {
        const response = await fetch("https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=idr,usd")
        const data = await response.json()
        setBtcRate(data.bitcoin.idr)
        setBtcRateUsd(data.bitcoin.usd)
        setIsLoading(false)
      } catch (error) {
        console.error("Failed to fetch rates:", error)
        setIsLoading(false)
      }
    }

    fetchRates()
  }, [])

  useEffect(() => {
    if (isLoading || !lastChanged || btcRate === 0 || btcRateUsd === 0) return

    const updateValues = () => {
      let baseIdr = 0

      switch (lastChanged) {
        case "sats":
          const sats = Number.parseFloat(satsValue.replace(/\./g, "").replace(/,/g, ".")) || 0
          baseIdr = sats * (btcRate / 100000000)
          break
        case "usd":
          const usd = Number.parseFloat(usdValue.replace(/\./g, "").replace(/,/g, ".")) || 0
          baseIdr = (usd / btcRateUsd) * btcRate
          break
        case "btc":
          const btc = Number.parseFloat(btcValue.replace(/\./g, "").replace(/,/g, ".")) || 0
          baseIdr = btc * btcRate
          break
        case "idr":
          baseIdr = Number.parseFloat(idrValue.replace(/\./g, "")) || 0
          break
      }

      if (lastChanged !== "sats") {
        const newSats = baseIdr / (btcRate / 100000000)
        setSatsValue(newSats > 0 ? formatNumber(Math.round(newSats).toString()) : "")
      }
      if (lastChanged !== "usd") {
        const newUsd = (baseIdr / btcRate) * btcRateUsd
        setUsdValue(newUsd > 0 ? formatNumber(newUsd.toFixed(8), 8) : "")
      }
      if (lastChanged !== "btc") {
        const newBtc = baseIdr / btcRate
        setBtcValue(newBtc > 0 ? formatNumber(newBtc.toFixed(8), 8) : "")
      }
      if (lastChanged !== "idr") {
        const roundedIdr = Math.round(baseIdr)
        if (roundedIdr < 1 && baseIdr > 0) {
          setIdrValue("Nilai terlalu kecil/mendekati 0")
        } else {
          setIdrValue(roundedIdr > 0 ? formatNumber(roundedIdr.toString()) : "")
        }
      }
    }

    updateValues()
  }, [satsValue, usdValue, btcValue, idrValue, lastChanged, btcRate, btcRateUsd, isLoading])

  const handleSatsChange = (value: string) => {
    // Remove formatting for calculation
    const cleanValue = value.replace(/\./g, "")
    setSatsValue(cleanValue)
    setLastChanged("sats")
  }

  const handleUsdChange = (value: string) => {
    const cleanValue = value.replace(/\./g, "").replace(/,/g, ".")
    setUsdValue(cleanValue)
    setLastChanged("usd")
  }

  const handleBtcChange = (value: string) => {
    const cleanValue = value.replace(/\./g, "").replace(/,/g, ".")
    setBtcValue(cleanValue)
    setLastChanged("btc")
  }

  const handleIdrChange = (value: string) => {
    const cleanValue = value.replace(/\./g, "")
    setIdrValue(cleanValue)
    setLastChanged("idr")
  }

  return (
    <div className="space-y-3">
      {isLoading ? (
        <div className="flex items-center justify-center py-8">
          <Loader2 className="w-6 h-6 text-primary animate-spin" />
        </div>
      ) : (
        <div className="space-y-2">
          {/* Indonesian Rupiah */}
          <div className="bg-slate-700/30 dark:bg-slate-800/50 border border-slate-600/50 rounded-xl p-2">
            <div className="flex items-center gap-2 mb-1">
              <div className="w-8 h-8 bg-blue-500/20 rounded-full flex items-center justify-center flex-shrink-0">
                <Banknote className="w-4 h-4 text-blue-500" />
              </div>
              <p className="text-xs font-semibold text-white">IDR</p>
            </div>
            <Input
              type="text"
              value={idrValue}
              onChange={(e) => handleIdrChange(e.target.value)}
              placeholder="0"
              className="text-right text-lg font-bold h-auto py-1.5 px-2 bg-slate-800/50 border-slate-600 focus-visible:ring-primary dark:text-white w-full"
            />
          </div>

          {/* Satoshis */}
          <div className="bg-slate-700/30 dark:bg-slate-800/50 border border-slate-600/50 rounded-xl p-2">
            <div className="flex items-center gap-2 mb-1">
              <div className="w-8 h-8 bg-orange-500/20 rounded-full flex items-center justify-center flex-shrink-0">
                <Coins className="w-4 h-4 text-orange-500" />
              </div>
              <p className="text-xs font-semibold text-white">SATS</p>
            </div>
            <Input
              type="text"
              value={satsValue}
              onChange={(e) => handleSatsChange(e.target.value)}
              placeholder="0"
              className="text-right text-lg font-bold h-auto py-1.5 px-2 bg-slate-800/50 border-slate-600 focus-visible:ring-primary dark:text-white w-full"
            />
          </div>

          {/* US Dollar */}
          <div className="bg-slate-700/30 dark:bg-slate-800/50 border border-slate-600/50 rounded-xl p-2">
            <div className="flex items-center gap-2 mb-1">
              <div className="w-8 h-8 bg-green-500/20 rounded-full flex items-center justify-center flex-shrink-0">
                <DollarSign className="w-4 h-4 text-green-500" />
              </div>
              <p className="text-xs font-semibold text-white">USD</p>
            </div>
            <Input
              type="text"
              value={usdValue}
              onChange={(e) => handleUsdChange(e.target.value)}
              placeholder="0"
              className="text-right text-lg font-bold h-auto py-1.5 px-2 bg-slate-800/50 border-slate-600 focus-visible:ring-primary dark:text-white w-full"
            />
          </div>

          {/* Bitcoin */}
          <div className="bg-slate-700/30 dark:bg-slate-800/50 border border-slate-600/50 rounded-xl p-2">
            <div className="flex items-center gap-2 mb-1">
              <div className="w-8 h-8 bg-orange-500/20 rounded-full flex items-center justify-center flex-shrink-0">
                <Bitcoin className="w-4 h-4 text-orange-500" />
              </div>
              <p className="text-xs font-semibold text-white">BTC</p>
            </div>
            <Input
              type="text"
              value={btcValue}
              onChange={(e) => handleBtcChange(e.target.value)}
              placeholder="0"
              className="text-right text-lg font-bold h-auto py-1.5 px-2 bg-slate-800/50 border-slate-600 focus-visible:ring-primary dark:text-white w-full"
            />
          </div>
        </div>
      )}
    </div>
  )
}
