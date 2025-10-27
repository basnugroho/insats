import axios from "axios"
import Tesseract from "tesseract.js"

// Using simple price detection from image metadata and manual input

let ocrWorker: Tesseract.Worker | null = null

export async function detectPriceAndProduct(imageUri: string): Promise<{
  price: string | null
  productName: string | null
}> {
  try {
    console.log("[v0] Starting OCR price and product detection...")

    // Initialize Tesseract worker if not already initialized
    if (!ocrWorker) {
      ocrWorker = await Tesseract.createWorker("ind", 1, {
        logger: (m) => {
          if (m.status === "recognizing text") {
            console.log(`[v0] OCR Progress: ${Math.round(m.progress * 100)}%`)
          }
        },
      })
    }

    // Perform OCR on the image
    const {
      data: { text },
    } = await ocrWorker.recognize(imageUri)

    console.log("[v0] OCR Raw text:", text)

    // Extract product name (first few lines before price)
    const lines = text.split("\n").filter((line) => line.trim().length > 0)
    let productName: string | null = null

    // Look for product name in first 3 lines (excluding lines with only numbers or prices)
    for (let i = 0; i < Math.min(3, lines.length); i++) {
      const line = lines[i].trim()
      // Skip lines that are mostly numbers or contain price patterns
      if (!/^[\d\s.,Rp]+$/.test(line) && line.length > 2) {
        productName = line
        break
      }
    }

    // Extract price patterns from OCR text
    // Look for patterns like: Rp 15.000, Rp15000, 15000, 15.000, 639.000.000, etc.
    const pricePatterns = [
      /Rp\.?\s*(\d{1,3}(?:[.,]\d{3})*)/gi, // Rp 15.000 or Rp15000
      /(\d{1,3}(?:[.,]\d{3}){2,})/g, // 639.000.000 (multiple thousand separators)
      /(\d{1,3}(?:[.,]\d{3})+)/g, // 15.000 or 15,000
      /(\d{5,})/g, // 15000 (5+ digits for larger numbers)
    ]

    const detectedPrices: number[] = []

    for (const pattern of pricePatterns) {
      const matches = text.matchAll(pattern)
      for (const match of matches) {
        const priceStr = match[1] || match[0]
        const numericPrice = Number.parseInt(priceStr.replace(/[.,]/g, ""), 10)

        // Filter reasonable prices (between 100 and 1,000,000,000 IDR)
        if (numericPrice >= 100 && numericPrice <= 1000000000) {
          detectedPrices.push(numericPrice)
        }
      }
    }

    let price: string | null = null
    if (detectedPrices.length > 0) {
      // Return the most common or median price if multiple detected
      const priceValue = detectedPrices.sort((a, b) => a - b)[Math.floor(detectedPrices.length / 2)]
      price = `Rp ${priceValue.toLocaleString("id-ID")}`
      console.log("[v0] Detected price:", price)
    } else {
      console.log("[v0] No price detected in OCR text")
    }

    console.log("[v0] Detected product name:", productName)

    return { price, productName }
  } catch (err) {
    console.error("[v0] Price and product detection error:", err)
    return { price: null, productName: null }
  }
}

export async function detectPriceTag(imageUri: string): Promise<string | null> {
  const result = await detectPriceAndProduct(imageUri)
  return result.price
}

export async function convertToSats(priceInput: string | number): Promise<number> {
  try {
    // Parse price input
    let priceInRupiah: number

    if (typeof priceInput === "string") {
      // Remove non-numeric characters
      priceInRupiah = Number.parseInt(priceInput.replace(/\D/g, ""), 10)
    } else {
      priceInRupiah = priceInput
    }

    let btcToIdr: number | null = null

    // Try CoinGecko API
    try {
      const response = await axios.get("https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=idr", {
        headers: {
          "User-Agent": "InSats-App/1.0",
        },
        timeout: 5000,
      })

      if (response.data?.bitcoin?.idr) {
        btcToIdr = response.data.bitcoin.idr
        console.log("[v0] CoinGecko BTC rate (IDR):", btcToIdr)
      }
    } catch (err) {
      console.log("[v0] CoinGecko API failed, using fallback")
    }

    // Fallback rate if API fails
    if (!btcToIdr || btcToIdr <= 0 || isNaN(btcToIdr)) {
      btcToIdr = 1853000000 // ~1.85 billion IDR per BTC (current approximate rate)
      console.log("[v0] Using fallback BTC/IDR rate:", btcToIdr)
    }

    const validPrice = Number.isFinite(priceInRupiah) && priceInRupiah > 0 ? priceInRupiah : 0

    if (validPrice === 0) {
      console.log("[v0] Invalid price input")
      return 1
    }

    // Calculate BTC amount
    const btcAmount = validPrice / btcToIdr

    // Convert BTC to Satoshis (1 BTC = 100,000,000 sats)
    const sats = Math.round(btcAmount * 100000000)

    console.log(
      "[v0] Conversion: IDR",
      validPrice,
      "-> BTC/IDR rate",
      btcToIdr,
      "-> BTC",
      btcAmount.toFixed(8),
      "-> Sats",
      sats,
    )

    return sats > 0 ? sats : 1
  } catch (err) {
    console.error("[v0] Conversion error:", err)
    // Final fallback
    const fallbackRate = 1853000000
    const priceInRupiah =
      typeof priceInput === "string" ? Number.parseInt(priceInput.replace(/\D/g, ""), 10) : priceInput
    const validPrice = Number.isFinite(priceInRupiah) && priceInRupiah > 0 ? priceInRupiah : 0
    const sats = Math.round((validPrice / fallbackRate) * 100000000)
    console.log("[v0] Final fallback, Sats:", sats)
    return sats > 0 ? sats : 1
  }
}

// Historical price data for demonstration
export function getHistoricalPrices(currentPrice: number): {
  oneYearAgo: number
  threeYearsAgo: number
  fiveYearsAgo: number
} {
  // Approximate historical BTC/IDR rates
  // These are estimates for demonstration
  return {
    oneYearAgo: currentPrice * 0.65, // ~35% increase
    threeYearsAgo: currentPrice * 0.35, // ~65% increase
    fiveYearsAgo: currentPrice * 0.15, // ~85% increase
  }
}

export function calculateAverageDecline(
  currentPrice: number,
  oneYearAgo: number,
  threeYearsAgo: number,
  fiveYearsAgo: number,
): { perYear: number; percentage: number } {
  const totalIncrease = currentPrice - fiveYearsAgo
  const yearsSpan = 5
  const perYear = totalIncrease / yearsSpan
  const percentage = ((currentPrice - fiveYearsAgo) / fiveYearsAgo) * 100

  return {
    perYear,
    percentage,
  }
}

export function cleanupOCRWorker(): void {
  if (ocrWorker) {
    ocrWorker.terminate()
    ocrWorker = null
    console.log("[v0] OCR worker terminated")
  }
}
