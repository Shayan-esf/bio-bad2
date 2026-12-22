import { useRef, useEffect } from 'react'
import { detectBarcode, analyzePlateOnDevice, playScanFeedback } from '../../lib/calorie/food-scanner.js'
import { evaluateFoodCompatibility } from '../../lib/calorie/health-compatibility.js'

// Everything that turns a picture into a result: the shutter on the live stream, an uploaded
// photo, and the on-device pass over a plate.
export function useScanCapture({
  videoRef,
  stopCamera,
  scanMode,
  healthProfile,
  setCapturedImage,
  setErrorMsg,
  setStage,
  setScanResult,
  setLabelResult,
  setPlateItems,
  onBarcodeFound,
}) {
  const fileInputRef = useRef(null)
  const analysisTimerRef = useRef(null)

  useEffect(() => {
    return () => {
      if (analysisTimerRef.current) {
        clearTimeout(analysisTimerRef.current)
      }
    }
  }, [])

  const processPlateCanvas = (canvas) => {
    stopCamera()
    setStage('analyzing')
    setErrorMsg('')

    if (analysisTimerRef.current) {
      clearTimeout(analysisTimerRef.current)
    }
    analysisTimerRef.current = setTimeout(() => {
      try {
        const result = analyzePlateOnDevice(canvas)
        if (result && !result.rejected && result.items?.length > 0) {
          playScanFeedback()
          setScanResult(result)
          setPlateItems(result.items)
          setStage('result')
        } else {
          // The analyzer says why it refused, so the retry hint is about the photo, not a generic error.
          setErrorMsg(result?.reasonFa || 'تحلیل تصویر روی گوشی ممکن نشد.')
          setStage('camera')
        }
      } catch (err) {
        console.error('Local plate analysis error:', err)
        setErrorMsg('خطا در پردازش تصویر روی دستگاه')
        setStage('camera')
      }
    }, 1000)
  }

  const processLabelImage = async (dataUrl) => {
    stopCamera()
    setStage('analyzing')
    setErrorMsg('')
    try {
      const resp = await fetch('/api/calorie/scan-label', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageBase64: dataUrl, healthProfile }),
      })
      if (!resp.ok) throw new Error('label_scan_failed')
      const data = await resp.json()
      const compatibility = data.compatibility || evaluateFoodCompatibility(data, healthProfile)
      playScanFeedback()
      setLabelResult?.({ ...data, compatibility })
      setStage('result')
    } catch (err) {
      console.error('Label scan error:', err)
      setErrorMsg('خطا در تحلیل برچسب محصول. لطفاً مجدداً عکس بگیرید.')
      setStage('camera')
    }
  }

  // Capture button (still photo from video stream)
  const handleCaptureFromCamera = () => {
    const video = videoRef.current
    if (!video) return

    const canvas = document.createElement('canvas')
    canvas.width = video.videoWidth || 640
    canvas.height = video.videoHeight || 480
    const ctx = canvas.getContext('2d')
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
    const dataUrl = canvas.toDataURL('image/jpeg', 0.85)
    setCapturedImage(dataUrl)

    if (scanMode === 'barcode') {
      detectBarcode(canvas).then(hit => {
        if (hit && hit.code) {
          playScanFeedback()
          onBarcodeFound(hit.code)
        } else {
          setErrorMsg('بارکدی در این کادر تشخیص داده نشد. لطفاً دوربین را نزدیک‌تر بگیرید.')
        }
      })
    } else if (scanMode === 'label') {
      processLabelImage(dataUrl)
    } else {
      processPlateCanvas(canvas)
    }
  }

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return

    const reader = new FileReader()
    reader.onload = () => {
      const img = new Image()
      img.onload = () => {
        const canvas = document.createElement('canvas')
        canvas.width = img.naturalWidth || 640
        canvas.height = img.naturalHeight || 480
        const ctx = canvas.getContext('2d')
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
        setCapturedImage(reader.result)

        if (scanMode === 'barcode') {
          detectBarcode(canvas).then(hit => {
            if (hit && hit.code) {
              playScanFeedback()
              onBarcodeFound(hit.code)
            } else {
              setErrorMsg('بارکدی در این عکس تشخیص داده نشد.')
            }
          })
        } else if (scanMode === 'label') {
          processLabelImage(reader.result)
        } else {
          processPlateCanvas(canvas)
        }
      }
      img.src = reader.result
    }
    reader.readAsDataURL(file)
  }

  return { fileInputRef, handleCaptureFromCamera, handleFileUpload }
}
