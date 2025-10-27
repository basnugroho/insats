"use client"

import { useState, useEffect } from "react"
import { Loader2, AlertCircle, TrendingUp, TrendingDown } from "lucide-react"

export default function BtcRateCard() {
  const [btcRate, setBtcRate] = useState<number | null>(null)
  const [usdRate, setUsdRate] = useState<number | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [priceChange, setPriceChange] = useState<number>(0)
  const [isFallback, setIsFallback] = useState(false)

  useEffect(() => {
    const fetchRates = async () => {
      try {
        const controller = new AbortController()
        const timeoutId = setTimeout(() => controller.abort(), 5000) // 5 second timeout

        const response = await fetch(
          "https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=idr,usd&include_24hr_change=true",
          {
            signal: controller.signal,
            headers: {
              "User-Agent": "InSats-App/1.0",
            },
          },
        )

        clearTimeout(timeoutId)

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`)
        }

        const data = await response.json()

        if (data?.bitcoin?.idr && data?.bitcoin?.usd) {
          setBtcRate(data.bitcoin.idr)
          setUsdRate(data.bitcoin.usd)
          setPriceChange(data.bitcoin.idr_24h_change || 0)
          setIsFallback(false)
          setIsLoading(false)
        } else {
          throw new Error("Invalid API response")
        }
      } catch (error) {
        const fallbackBtcRate = 1853000000 // ~1.85 billion IDR per BTC
        const fallbackUsdRate = 95000 // ~$95k USD per BTC

        setBtcRate(fallbackBtcRate)
        setUsdRate(fallbackUsdRate)
        setPriceChange(2.35) // Default fallback percentage
        setIsFallback(true)
        setIsLoading(false)
      }
    }

    fetchRates()
    const interval = setInterval(fetchRates, 60000) // Update every minute

    return () => clearInterval(interval)
  }, [])

  if (isLoading) {
    return (
      <div className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 backdrop-blur-sm border border-primary/20 rounded-2xl p-6 mb-6">
        <div className="flex items-center justify-center py-4">
          <Loader2 className="w-6 h-6 text-primary animate-spin" />
        </div>
      </div>
    )
  }

  const satsToIdr = btcRate ? btcRate / 100000000 : 0
  const isPositive = priceChange >= 0

  return (
    <div className="bg-gradient-to-br from-orange-500/15 to-orange-600/10 backdrop-blur-sm border-2 border-orange-500/40 rounded-2xl p-6 shadow-xl shadow-orange-500/10">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold text-orange-400">Rate Hari Ini</h3>
        <div className="flex items-center gap-2">
          <div className={`flex items-center gap-1 ${isPositive ? "text-green-400" : "text-red-400"}`}>
            {isPositive ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
            <span className="text-sm font-semibold">
              {isPositive ? "+" : ""}
              {priceChange.toFixed(2)}%
            </span>
          </div>
          {isFallback && (
            <div className="flex items-center gap-1 text-yellow-400" title="Menggunakan rate estimasi">
              <AlertCircle className="w-4 h-4" />
            </div>
          )}
        </div>
      </div>

      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-slate-800/60 rounded-xl p-4 border border-orange-500/20">
            <p className="text-slate-400 text-xs mb-1">1 Sats (Satoshis)</p>
            <p className="text-orange-500 font-bold text-lg">
              Rp {satsToIdr.toLocaleString("id-ID", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
          </div>

          <div className="bg-slate-800/60 rounded-xl p-4 border border-orange-500/20">
            <p className="text-slate-400 text-xs mb-1">1 BTC (USD)</p>
            <p className="text-orange-400 font-bold text-lg">
              ${usdRate?.toLocaleString("en-US", { maximumFractionDigits: 0 })}
            </p>
          </div>
        </div>

        <div className="bg-slate-800/60 rounded-xl p-4 border border-orange-500/20">
          <p className="text-slate-400 text-xs mb-1">1 BTC</p>
          <p className="text-white font-bold text-xl">
            Rp {btcRate?.toLocaleString("id-ID", { maximumFractionDigits: 0 })}
          </p>
        </div>
      </div>

      <div className="mt-4 p-3 bg-orange-500/10 border border-orange-500/30 rounded-lg">
        <p className="text-slate-300 text-sm leading-relaxed">
          Kamu gak harus punya 1 bitcoin penuh untuk memulai. 1 bitcoin = 100 juta sats (satoshis)
        </p>
      </div>

      {isFallback && (
        <p className="text-yellow-400/70 text-xs mt-3 text-center">Menggunakan rate estimasi (API tidak tersedia)</p>
      )}
    </div>
  )
}
