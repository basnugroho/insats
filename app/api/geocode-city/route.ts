export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const city = searchParams.get("city")

  if (!city) {
    return Response.json({ error: "Missing city name" }, { status: 400 })
  }

  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(city)}&limit=1`,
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

    if (data.length === 0) {
      return Response.json({ error: "City not found" }, { status: 404 })
    }

    const result = data[0]
    return Response.json({
      city: result.name || city,
      latitude: Number.parseFloat(result.lat),
      longitude: Number.parseFloat(result.lon),
      locationName: result.display_name || "",
    })
  } catch (error) {
    console.error("Geocoding error:", error)
    return Response.json({ error: "Geocoding failed" }, { status: 500 })
  }
}
