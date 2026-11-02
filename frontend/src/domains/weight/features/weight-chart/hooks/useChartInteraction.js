import { useState, useRef, useLayoutEffect } from 'react'

// The card scales to whatever width its container gives it, so the plot is drawn against the
// measured pixel width instead of a fixed viewBox.
export function useChartViewport() {
  const wrapRef = useRef(null)
  const tipRef = useRef(null)
  const [wrapWidth, setWrapWidth] = useState(360)

  useLayoutEffect(() => {
    if (!wrapRef.current) return
    const updateSize = () => {
      if (wrapRef.current) {
        setWrapWidth(wrapRef.current.clientWidth || 360)
      }
    }
    updateSize()
    const ro = new ResizeObserver(updateSize)
    ro.observe(wrapRef.current)
    return () => ro.disconnect()
  }, [])

  return { wrapRef, tipRef, wrapWidth }
}

// Scrubber: the pointer picks the nearest plotted point, and a new series drops the stale hover.
export function useChartScrubber({ points, enrichedPoints, weightCoords, wrapRef }) {
  const [hoverIndex, setHoverIndex] = useState(null)

  useLayoutEffect(() => {
    setHoverIndex(null)
  }, [points])

  const handlePointer = e => {
    if (!enrichedPoints.length) return
    const rect = wrapRef.current?.getBoundingClientRect()
    if (!rect) return
    const clientX = e.touches ? e.touches[0].clientX : e.clientX
    if (clientX == null) return

    const relX = clientX - rect.left
    // Find closest point by X coordinate
    let closestIdx = 0
    let minDiff = Infinity
    weightCoords.forEach((c, idx) => {
      const diff = Math.abs(c.x - relX)
      if (diff < minDiff) {
        minDiff = diff
        closestIdx = idx
      }
    })
    setHoverIndex(closestIdx)
  }

  const activeCoord = hoverIndex != null ? weightCoords[hoverIndex] : null

  return { wrapRef, hoverIndex, setHoverIndex, activeCoord, handlePointer }
}

// Keep the tooltip inside the card, flipping under the point when there is no room above it.
export function useTooltipPlacement({ tipRef, wrapRef, activeCoord }) {
  useLayoutEffect(() => {
    if (!tipRef.current || !activeCoord || !wrapRef.current) return
    const tip = tipRef.current
    const wrapW = wrapRef.current.clientWidth
    const tipW = tip.offsetWidth
    const tipH = tip.offsetHeight

    let left = activeCoord.x - tipW / 2
    if (left < 10) left = 10
    if (left + tipW > wrapW - 10) left = wrapW - tipW - 10

    let top = activeCoord.y - tipH - 14
    if (top < 8) {
      top = activeCoord.y + 16 // Flip below point if too close to ceiling
    }

    tip.style.left = `${left}px`
    tip.style.top = `${top}px`
  }, [activeCoord])
}
