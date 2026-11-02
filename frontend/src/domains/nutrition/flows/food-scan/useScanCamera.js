import { useState, useRef, useEffect, useCallback } from 'react'
import { detectBarcode, playScanFeedback, toggleTorch, setCameraZoom } from '../../lib/calorie/food-scanner.js'

// The camera itself: getUserMedia lifecycle, the torch/zoom/facing controls and the continuous
// barcode loop that feeds whatever the lens lands on back to the flow.
export function useScanCamera({ stage, scanMode, onBarcodeFound }) {
  const [isCameraActive, setIsCameraActive] = useState(false)
  const [cameraError, setCameraError] = useState(null)

  const [facingMode, setFacingMode] = useState('environment') // 'environment' | 'user'
  const [torchOn, setTorchOn] = useState(false)
  const [hasTorch, setHasTorch] = useState(false)
  const [zoomLevel, setZoomLevel] = useState(1)
  const [hasZoom, setHasZoom] = useState(false)

  const videoRef = useRef(null)
  const streamRef = useRef(null)
  const scanIntervalRef = useRef(null)
  const lastScannedBarcodeRef = useRef(null)
  const scanCooldownRef = useRef(false)

  const onBarcodeFoundRef = useRef(onBarcodeFound)
  onBarcodeFoundRef.current = onBarcodeFound

  // Start device camera with constraints
  const startCamera = useCallback(async (facing = facingMode) => {
    setCameraError(null)
    setTorchOn(false)
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError('دوربین در این مرورگر در دسترس نیست. می‌توانید عکس آپلود کنید.')
      return
    }

    try {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(tr => tr.stop())
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: facing } },
        audio: false,
      })
      streamRef.current = stream

      const track = stream.getVideoTracks()[0]
      if (track) {
        const caps = track.getCapabilities?.() || {}
        setHasTorch(Boolean(caps.torch))
        setHasZoom(Boolean(caps.zoom))
      }

      if (videoRef.current) {
        videoRef.current.srcObject = stream
        await videoRef.current.play().catch(() => {})
        setIsCameraActive(true)
      }
    } catch (err) {
      console.warn('[food-scan] Camera access error:', err)
      setCameraError('دسترسی به دوربین داده نشد یا مسدود است.')
      setIsCameraActive(false)
    }
  }, [facingMode])

  // Stop device camera
  const stopCamera = useCallback(() => {
    if (scanIntervalRef.current) {
      clearInterval(scanIntervalRef.current)
      scanIntervalRef.current = null
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(tr => tr.stop())
      streamRef.current = null
    }
    setIsCameraActive(false)
    setTorchOn(false)
  }, [])

  useEffect(() => {
    if (stage === 'camera') {
      startCamera(facingMode)
    } else {
      stopCamera()
    }
    return () => {
      stopCamera()
    }
  }, [stage, facingMode, startCamera, stopCamera])

  // Toggle Torch / Flashlight
  const handleToggleTorch = async () => {
    const track = streamRef.current?.getVideoTracks()[0]
    if (!track) return
    const nextState = !torchOn
    const ok = await toggleTorch(track, nextState)
    if (ok) setTorchOn(nextState)
  }

  // Toggle Camera Front / Back
  const handleFlipCamera = () => {
    const nextFacing = facingMode === 'environment' ? 'user' : 'environment'
    setFacingMode(nextFacing)
  }

  // Toggle Zoom (1x / 2x)
  const handleToggleZoom = async () => {
    const track = streamRef.current?.getVideoTracks()[0]
    if (!track) return
    const nextZoom = zoomLevel === 1 ? 2 : 1
    const ok = await setCameraZoom(track, nextZoom)
    if (ok) setZoomLevel(nextZoom)
  }

  // Continuous barcode detection loop
  useEffect(() => {
    if (stage !== 'camera' || scanMode !== 'barcode' || !isCameraActive) {
      if (scanIntervalRef.current) {
        clearInterval(scanIntervalRef.current)
        scanIntervalRef.current = null
      }
      return
    }

    let isScanning = false
    scanIntervalRef.current = setInterval(async () => {
      if (isScanning || scanCooldownRef.current || !videoRef.current || videoRef.current.readyState < 2) return
      isScanning = true
      try {
        const hit = await detectBarcode(videoRef.current)
        if (hit && hit.code) {
          if (hit.code !== lastScannedBarcodeRef.current) {
            lastScannedBarcodeRef.current = hit.code
            scanCooldownRef.current = true
            playScanFeedback()
            onBarcodeFoundRef.current(hit.code)
            setTimeout(() => {
              scanCooldownRef.current = false
            }, 1800)
          }
        }
      } catch {
        // Continue scanning next frame
      } finally {
        isScanning = false
      }
    }, 220)

    return () => {
      if (scanIntervalRef.current) {
        clearInterval(scanIntervalRef.current)
        scanIntervalRef.current = null
      }
    }
  }, [stage, scanMode, isCameraActive])

  return {
    videoRef,
    streamRef,
    isCameraActive,
    cameraError,
    hasTorch,
    torchOn,
    hasZoom,
    zoomLevel,
    startCamera,
    stopCamera,
    handleToggleTorch,
    handleFlipCamera,
    handleToggleZoom,
  }
}
