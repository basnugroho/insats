export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const lat = searchParams.get("lat")
  const lon = searchParams.get("lon")

  if (!lat || !lon) {
    return Response.json({ error: "Missing coordinates" }, { status: 400 })
  }

  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&addressdetails=1`,
      {
        headers: {
          "User-Agent": "InSats-App/1.0 (Bitcoin Price Scanner)",
          Referer: "https://insats.app",
        },
      },
    )

    if (!response.ok) {
      throw new Error(`Nominatim error: ${response.status}`)
    }

    const data = await response.json()
    const address = data.address || {}

    const suburb = address.suburb || address.neighbourhood || address.quarter || ""
    const city = address.city || address.town || address.village || address.county || ""

    return Response.json({
      suburb,
      city,
      latitude: Number.parseFloat(lat),
      longitude: Number.parseFloat(lon),
    })
  } catch (error) {
    console.error("Reverse geocoding error:", error)
    return Response.json({ suburb: "", city: "Lokasi terdeteksi" }, { status: 200 })
  }
}
