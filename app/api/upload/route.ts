import { type NextRequest, NextResponse } from "next/server"

// In-memory storage for demo purposes
// In production, use a database like Supabase, MongoDB, etc.
const uploadedProducts: any[] = []

export async function POST(request: NextRequest) {
  try {
    const data = await request.json()

    const uploadRecord = {
      id: Date.now().toString(),
      ...data,
      timestamp: new Date().toISOString(),
      satsAmount: data.detectedPrice ? await convertToSats(data.detectedPrice) : null,
    }

    // Get location name if coordinates provided
    if (data.includeLocation && data.latitude && data.longitude) {
      try {
        const locationName = await reverseGeocode(data.latitude, data.longitude)
        uploadRecord.locationName = locationName
      } catch (err) {
        console.error("Reverse geocoding error:", err)
        uploadRecord.locationName = "Location captured"
      }
    }

    // Store in memory
    uploadedProducts.push(uploadRecord)

    // Log for debugging
    console.log("[v0] Product uploaded:", uploadRecord)

    return NextResponse.json(uploadRecord, { status: 200 })
  } catch (error) {
    console.error("Upload error:", error)
    return NextResponse.json({ error: "Upload failed" }, { status: 500 })
  }
}

export async function GET() {
  return NextResponse.json(uploadedProducts)
}

async function convertToSats(price: string): Promise<string> {
  try {
    const numericPrice = Number.parseInt(price.replace(/\D/g, ""))
    const response = await fetch("https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=idr")
    const data = await response.json()
    const btcToIdr = data.bitcoin.idr
    const btcAmount = numericPrice / btcToIdr
    const sats = Math.round(btcAmount * 100000000)
    return sats.toLocaleString("id-ID")
  } catch (err) {
    const numericPrice = Number.parseInt(price.replace(/\D/g, ""))
    const sats = Math.round((numericPrice / 600000) * 100000000)
    return sats.toLocaleString("id-ID")
  }
}

async function reverseGeocode(latitude: number, longitude: number): Promise<string> {
  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`,
      {
        headers: {
          "User-Agent": "BitcoinPriceScanner/1.0 (Product price detection app)",
          Referer: "https://bitcoin-price-scanner.vercel.app",
        },
      },
    )

    if (!response.ok) {
      console.error(`Nominatim API error: ${response.status}`)
      throw new Error(`Nominatim API returned ${response.status}`)
    }

    const data = await response.json()
    return data.address?.city || data.address?.town || data.address?.village || "Unknown Location"
  } catch (err) {
    console.error("Reverse geocoding failed:", err)
    throw err
  }
}
