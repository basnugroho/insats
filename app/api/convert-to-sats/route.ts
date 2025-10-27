import { convertToSats } from "@/lib/price-detection"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const price = Number.parseInt(searchParams.get("price") || "0")

    if (price <= 0) {
      return Response.json({ error: "Invalid price" }, { status: 400 })
    }

    const sats = await convertToSats(price)

    return Response.json({ sats })
  } catch (error) {
    console.error("Conversion error:", error)
    return Response.json({ error: "Conversion failed" }, { status: 500 })
  }
}
