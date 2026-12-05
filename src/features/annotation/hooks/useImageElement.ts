import { useEffect, useState } from 'react'

// Konva draws an <img> element, so load the photo into one first
export function useImageElement(src: string) {
  const [loaded, setLoaded] = useState<{ src: string; image: HTMLImageElement } | null>(null)

  useEffect(() => {
    const image = new Image()
    image.onload = () => setLoaded({ src, image })
    image.src = src
    return () => {
      image.onload = null
    }
  }, [src])

  // Only use the image if it belongs to the current photo
  return loaded?.src === src ? loaded.image : null
}