import { compressImage, checkLocalStorageAvailable } from "./image-compression"

export interface SavedItem {
  id: string
  image: string
  productName: string
  category: string
  price: string
  sats: number
  btc: number
  location?: string
  timestamp: number
  date: string
  historicalSats: {
    oneYearAgo: number
    threeYearsAgo: number
    fiveYearsAgo: number
  }
}

const STORAGE_KEY = "insats_saved_items"
const CATEGORIES_KEY = "insats_categories"

export const DEFAULT_CATEGORIES = [
  "Makanan & Minuman",
  "Elektronik",
  "Pakaian",
  "Kesehatan",
  "Transportasi",
  "Hiburan",
  "Lainnya",
]

export function getCategories(): string[] {
  if (typeof window === "undefined") return DEFAULT_CATEGORIES
  const stored = localStorage.getItem(CATEGORIES_KEY)
  return stored ? JSON.parse(stored) : DEFAULT_CATEGORIES
}

export function addCategory(category: string): void {
  const categories = getCategories()
  if (!categories.includes(category)) {
    categories.push(category)
    localStorage.setItem(CATEGORIES_KEY, JSON.stringify(categories))
  }
}

export function deleteCategory(category: string): void {
  const categories = getCategories()
  const filtered = categories.filter((cat) => cat !== category)
  localStorage.setItem(CATEGORIES_KEY, JSON.stringify(filtered))
}

export async function saveItem(
  image: string,
  productName: string,
  category: string,
  price: string,
  sats: number,
  location?: string,
  historicalSats?: { oneYearAgo: number; threeYearsAgo: number; fiveYearsAgo: number },
): Promise<SavedItem> {
  console.log("[v0] saveItem called with:", { productName, category, price, sats, location })

  if (!checkLocalStorageAvailable()) {
    throw new Error("localStorage tidak tersedia. Pastikan browser tidak dalam mode private/incognito.")
  }

  let compressedImage = image
  try {
    console.log("[v0] Original image size:", (image.length / 1024).toFixed(2), "KB")

    compressedImage = await compressImage(image, 500, 0.4)
    console.log("[v0] Compressed image size:", (compressedImage.length / 1024).toFixed(2), "KB")

    if (compressedImage.length > 300 * 1024) {
      console.log("[v0] Image still too large, compressing further...")
      compressedImage = await compressImage(compressedImage, 300, 0.2)
      console.log("[v0] Final compressed size:", (compressedImage.length / 1024).toFixed(2), "KB")
    }
  } catch (error) {
    console.error("[v0] Image compression failed:", error)
    throw new Error("Gagal mengkompress gambar. Silakan coba dengan gambar yang lebih kecil.")
  }

  const items = getItems()
  const newItem: SavedItem = {
    id: Date.now().toString(),
    image: compressedImage,
    productName,
    category,
    price,
    sats,
    btc: sats / 100000000,
    location,
    timestamp: Date.now(),
    date: new Date().toLocaleString("id-ID"),
    historicalSats: historicalSats || {
      oneYearAgo: Math.round(sats * 1.54),
      threeYearsAgo: Math.round(sats * 2.86),
      fiveYearsAgo: Math.round(sats * 6.67),
    },
  }

  items.unshift(newItem)

  try {
    const dataToSave = JSON.stringify(items)
    console.log("[v0] Total data size to save:", (dataToSave.length / 1024).toFixed(2), "KB")

    if (dataToSave.length > 4 * 1024 * 1024) {
      console.warn("[v0] Data size approaching localStorage limit")
      // Remove oldest items if needed
      while (items.length > 10 && JSON.stringify(items).length > 4 * 1024 * 1024) {
        items.pop()
        console.log("[v0] Removed oldest item to free space, remaining items:", items.length)
      }
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
    console.log("[v0] Data saved successfully to localStorage")
  } catch (error) {
    console.error("[v0] localStorage error:", error)
    if (error instanceof Error && error.name === "QuotaExceededError") {
      console.log("[v0] QuotaExceededError, trying to save with fewer items...")
      const reducedItems = [newItem, ...items.slice(0, 5)]
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(reducedItems))
        console.log("[v0] Saved with reduced items (6 total)")
        return newItem
      } catch (retryError) {
        throw new Error("Penyimpanan penuh. Silakan hapus beberapa data lama dari menu Data Tersimpan.")
      }
    }
    throw new Error("Gagal menyimpan data: " + (error instanceof Error ? error.message : "Unknown error"))
  }

  console.log("[v0] Returning saved item:", newItem.id)
  return newItem
}

export function getItems(): SavedItem[] {
  if (typeof window === "undefined") return []
  const stored = localStorage.getItem(STORAGE_KEY)
  return stored ? JSON.parse(stored) : []
}

export function getItem(id: string): SavedItem | null {
  const items = getItems()
  return items.find((item) => item.id === id) || null
}

export function deleteItem(id: string): void {
  const items = getItems()
  const filtered = items.filter((item) => item.id !== id)
  localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered))
}

export function clearAllItems(): void {
  localStorage.removeItem(STORAGE_KEY)
}
