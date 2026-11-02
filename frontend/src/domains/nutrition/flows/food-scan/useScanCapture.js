import { useRef } from 'react'
import { detectBarcode, analyzePlateOnDevice, playScanFeedback } from '../../lib/calorie/food-scanner.js'

// Everything that turns a picture into a result: the shutter on the live stream, an uploaded
// photo, and the on-device pass over a plate.
export function useScanCapture({
  videoRef,
  stopCamera,
  scanMode,
  setCapturedImage,
  setErrorMsg,
  setStage,
  setAnalysisStep,
  setScanResult,
  setPlateItems,
  onBarcodeFound,
}) {
  const fileInputRef = useRef(null)

  const processPlateCanvas = (canvas) => {
    stopCamera()
    setStage('analyzing')
    setErrorMsg('')
    setAnalysisStep(0)
    setTimeout(() => setAnalysisStep(1), 300)
    setTimeout(() => setAnalysisStep(2), 600)
    setTimeout(() => setAnalysisStep(3), 900)

    setTimeout(() => {
      try {
        const result = analyzePlateOnDevice(canvas)
        if (result && result.items && result.items.length > 0) {
          playScanFeedback()
          setScanResult(result)
          setPlateItems(result.items)
          setStage('result')
        } else {
          setErrorMsg('تفکیک اجزا ممکن نشد. لطفاً در نور مناسب مجدد امتحان کنید.')
          setStage('camera')
        }
      } catch (err) {
        console.error('Local plate analysis error:', err)
        setErrorMsg('خطا در پردازش تصویر روی دستگاه')
        setStage('camera')
      }
    }, 1000)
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
    } else {
      processPlateCanvas(canvas)
    }
  }

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0]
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
