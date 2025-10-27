"use client"

import { useMemo } from "react"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Tooltip, ReferenceArea } from "recharts"
import { Bitcoin } from "lucide-react"

interface PriceHistoryProps {
  currentPrice: number
  currentSats: number
  productPrice?: string
}

const formatYAxis = (value: number) => {
  if (value >= 1000000) {
    return `${(value / 1000000).toFixed(1)}M`
  }
  if (value >= 1000) {
    return `${(value / 1000).toFixed(1)}K`
  }
  return value.toString()
}

export default function PriceHistory({ currentPrice, currentSats, productPrice }: PriceHistoryProps) {
  const historicalData = useMemo(() => {
    const btcRates = {
      "2020": 60000000,
      "2021": 150000000,
      "2022": 400000000,
      "2023": 500000000,
      "2024": 600000000,
      "2025": 750000000,
    }

    const satsHistory = Object.entries(btcRates).map(([year, rate]) => {
      const sats = Math.round((currentPrice / rate) * 100000000)
      return {
        year,
        sats,
        rate: rate / 1000000,
        isFuture: false,
      }
    })

    return satsHistory
  }, [currentPrice])

  const cagr = useMemo(() => {
    if (historicalData.length < 2) return 0
    const first = historicalData[0].sats
    const last = historicalData[historicalData.length - 1].sats
    const years = 5
    const cagrValue = Math.pow(last / first, 1 / years) - 1
    return cagrValue * 100
  }, [historicalData])

  const totalDiscount5Years = useMemo(() => {
    if (historicalData.length < 2) return 0
    const first = historicalData[0].sats
    const last = historicalData[historicalData.length - 1].sats
    const totalDiscountValue = ((first - last) / first) * 100
    return totalDiscountValue
  }, [historicalData])

  const futureData = useMemo(() => {
    const currentSatsValue = historicalData[historicalData.length - 1].sats
    const predictions = []
    for (let i = 1; i <= 5; i++) {
      const predictedSats = Math.round(currentSatsValue * Math.pow(1 + cagr / 100, i))
      predictions.push({
        year: (2025 + i).toString(),
        sats: null, // Historical data is null for future
        satsPrediction: predictedSats, // Use separate key for predictions
        isFuture: true,
      })
    }
    return predictions
  }, [historicalData, cagr])

  const chartData = useMemo(() => {
    const lastHistorical = historicalData[historicalData.length - 1]
    const bridgePoint = {
      ...lastHistorical,
      satsPrediction: lastHistorical.sats, // Bridge point for smooth transition
    }
    return [...historicalData, bridgePoint, ...futureData]
  }, [historicalData, futureData])

  return (
    <div className="w-full relative">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center gap-2 opacity-25 pointer-events-none z-10">
        <div className="w-12 h-12 bg-gray-600 rounded-2xl flex items-center justify-center">
          <Bitcoin className="w-8 h-8 text-gray-300" />
        </div>
        <span className="text-4xl font-bold text-gray-400">InSats</span>
      </div>

      <div className="mb-2 px-1">
        <h3 className="text-lg font-bold text-white tracking-tight">Harga dalam Sats</h3>
      </div>

      <div className="flex items-center justify-between px-2 mb-2">
        <div className="flex items-center gap-1.5">
          <div className="w-6 h-0.5 bg-primary rounded"></div>
          <span className="text-xs text-slate-200">Riwayat</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-6 h-0.5 bg-slate-400 rounded" style={{ borderTop: "2px dashed #94a3b8" }}></div>
          <span className="text-xs text-slate-200">Prediksi</span>
        </div>
      </div>

      <div className="mb-2">
        <ResponsiveContainer width="100%" height={360}>
          <LineChart data={chartData} margin={{ top: 5, right: 15, left: -10, bottom: 5 }}>
            <ReferenceArea x1="2020" x2="2025" fill="#1e293b" fillOpacity={0.4} />
            <ReferenceArea x1="2026" x2="2030" fill="#334155" fillOpacity={0.4} />
            <CartesianGrid strokeDasharray="3 3" stroke="#475569" opacity={0.3} />
            <XAxis dataKey="year" stroke="#e2e8f0" style={{ fontSize: "11px" }} tick={{ fill: "#e2e8f0" }} />
            <YAxis
              stroke="#e2e8f0"
              style={{ fontSize: "11px" }}
              tick={{ fill: "#e2e8f0" }}
              width={45}
              tickFormatter={formatYAxis}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "rgba(15, 23, 42, 0.95)",
                border: "1px solid rgba(247, 147, 26, 0.3)",
                borderRadius: "12px",
                padding: "8px 12px",
              }}
              labelStyle={{ color: "#F7931A", fontWeight: "bold", fontSize: "12px" }}
              itemStyle={{ color: "#fff", fontSize: "12px" }}
              formatter={(value: number, name: string, props: any) => {
                if (!value) return null

                const year = props.payload.year
                const isFuture = props.payload.isFuture

                // Show rupiah for current year (2025)
                if (year === "2025" && productPrice) {
                  return [
                    <>
                      <div key="sats">{`${value.toLocaleString("id-ID")} sats`}</div>
                      <div key="productPrice" className="text-green-400 font-bold">
                        {productPrice}
                      </div>
                    </>,
                    "Harga Saat Ini",
                  ]
                }

                return [
                  `${value.toLocaleString("id-ID")} sats${isFuture ? " (prediksi)" : ""}`,
                  isFuture ? "Prediksi" : "Riwayat",
                ]
              }}
            />
            <Line
              type="monotone"
              dataKey="sats"
              stroke="#F7931A"
              strokeWidth={3}
              name="Riwayat"
              connectNulls={false}
              dot={(props: any) => {
                if (props.payload.isFuture || !props.payload.sats) return null
                return <circle cx={props.cx} cy={props.cy} r={5} fill="#F7931A" stroke="#fff" strokeWidth={2} />
              }}
            />
            <Line
              type="monotone"
              dataKey="satsPrediction"
              stroke="#94a3b8"
              strokeWidth={2}
              strokeDasharray="5 5"
              name="Prediksi"
              connectNulls={false}
              dot={(props: any) => {
                if (!props.payload.satsPrediction) return null
                return <circle cx={props.cx} cy={props.cy} r={4} fill="#94a3b8" stroke="#fff" strokeWidth={2} />
              }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="bg-orange-900/30 rounded-2xl p-2 border border-orange-500/50 mx-1">
        <p className="text-xs text-orange-100 leading-relaxed font-medium break-words">
          Prediksi berdasarkan data historis, bukan nasihat keuangan, pelajari Bitcoin lebih lanjut
        </p>
      </div>
    </div>
  )
}
