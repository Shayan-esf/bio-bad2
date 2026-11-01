import { useState, useRef, useEffect, useCallback, useMemo } from 'react'
import { motion } from 'framer-motion'
import { FOOD_DATABASE } from '@shared/lib/nutrition/calorie-dataset.js'
import Icon from '@shared/ui/Icon.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'
import { GoalSyncStrip, SlotSelectorStrip } from './food-scan/strips.jsx'
import { ScanViewfinder, ScanModeSwitch, CaptureActions } from './food-scan/camera.jsx'
import { MultiScanBasket, RecentScansBar } from './food-scan/basket.jsx'
import { UnknownBarcodeForm } from './food-scan/unknown-barcode.jsx'
import { AnalyzingStage } from './food-scan/analyzing-stage.jsx'
import { PlateResult } from './food-scan/plate-result.jsx'
import {
  detectBarcode,
  fetchProductByBarcode,
  analyzePlateOnDevice,
  calcNutrients,
  playScanFeedback,
  toggleTorch,
  setCameraZoom,
  getMacroQualityBadge,
  saveCachedProduct,
  getRecentScans,
  addRecentScan,
} from '../lib/calorie/food-scanner.js'

export default function FoodScanFlow({
  initialSlot = 'lunch',
  dayTotals = { kcal: 0, protein: 0, carbs: 0, fat: 0 },
  targetKcal = 2000,
  onClose,
  onConfirmLog,
}) {
  const [selectedSlot, setSelectedSlot] = useState(initialSlot)
  const [scanMode, setScanMode] = useState('plate') // 'plate' | 'barcode'
  const [stage, setStage] = useState('camera') // 'camera' | 'analyzing' | 'result'
  const [analysisStep, setAnalysisStep] = useState(0)
  const [capturedImage, setCapturedImage] = useState(null)
  const [scanResult, setScanResult] = useState(null)
  const [barcodeProduct, setBarcodeProduct] = useState(null)
  const [barcodeGrams, setBarcodeGrams] = useState(100)
  const [plateItems, setPlateItems] = useState([])
  const [errorMsg, setErrorMsg] = useState('')
  const [isCameraActive, setIsCameraActive] = useState(false)
  const [cameraError, setCameraError] = useState(null)

  // Advanced Camera Controls
  const [facingMode, setFacingMode] = useState('environment') // 'environment' | 'user'
  const [torchOn, setTorchOn] = useState(false)
  const [hasTorch, setHasTorch] = useState(false)
  const [zoomLevel, setZoomLevel] = useState(1)
  const [hasZoom, setHasZoom] = useState(false)

  // Feature 4: Multi-Scan Cart / Basket Mode
  const [multiScanCart, setMultiScanCart] = useState([])
  const [isMultiScanMode, setIsMultiScanMode] = useState(true)

  // Feature 1: Unknown Barcode Crowdsource Form
  const [unregisteredBarcode, setUnregisteredBarcode] = useState(null)
  const [customFoodForm, setCustomFoodForm] = useState({
    nameFa: '',
    brand: '',
    kcalPer100g: '',
    proteinPer100g: '',
    carbsPer100g: '',
    fatPer100g: '',
    servingGrams: 100,
  })

  // Feature 2: Recent Scans Drawer & Quick DB Add
  const [recentScans, setRecentScans] = useState([])
  const [showAddMenu, setShowAddMenu] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')

  const videoRef = useRef(null)
  const streamRef = useRef(null)
  const fileInputRef = useRef(null)
  const scanIntervalRef = useRef(null)
  const lastScannedBarcodeRef = useRef(null)
  const scanCooldownRef = useRef(false)

  // Refresh recent scans
  const refreshRecents = useCallback(() => {
    setRecentScans(getRecentScans())
  }, [])

  useEffect(() => {
    refreshRecents()
  }, [refreshRecents])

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
            handleBarcodeFound(hit.code)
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

  // Process found barcode
  const handleBarcodeFound = async (code) => {
    setErrorMsg('')
    try {
      const prod = await fetchProductByBarcode(code)
      if (prod && !prod.isUnregistered) {
        if (isMultiScanMode && stage === 'camera') {
          // Direct add to multi-scan cart without closing camera!
          const g = prod.servingGrams || 100
          const nut = calcNutrients(prod, g)
          const cartItem = {
            id: `scan_cart_${Date.now()}_${Math.random()}`,
            foodId: `bc_${prod.barcode}`,
            barcode: prod.barcode,
            nameFa: prod.nameFa,
            brand: prod.brand || '',
            kcalPer100g: prod.kcalPer100g || 0,
            proteinPer100g: prod.proteinPer100g || 0,
            carbsPer100g: prod.carbsPer100g || 0,
            fatPer100g: prod.fatPer100g || 0,
            amount: 1,
            unit: 'بسته',
            grams: g,
            kcal: nut.kcal,
            protein: nut.protein,
            carbs: nut.carbs,
            fat: nut.fat,
            icon: prod.icon || '📦',
          }
          setMultiScanCart(prev => [cartItem, ...prev])
          refreshRecents()
        } else {
          stopCamera()
          setBarcodeProduct(prod)
          setBarcodeGrams(prod.servingGrams || 100)
          setStage('result')
        }
      } else {
        // Unknown barcode -> open crowdsource registration modal
        stopCamera()
        setUnregisteredBarcode(code)
        setCustomFoodForm({
          nameFa: '',
          brand: '',
          kcalPer100g: '',
          proteinPer100g: '',
          carbsPer100g: '',
          fatPer100g: '',
          servingGrams: 100,
        })
      }
    } catch {
      setErrorMsg('خطا در دریافت مشخصات بارکد')
    }
  }

  // Save unknown barcode manually (Feature 1)
  const handleSaveUnknownBarcode = () => {
    if (!customFoodForm.nameFa.trim()) {
      setErrorMsg('لطفاً نام محصول را وارد کنید.')
      return
    }
    const kcal = Math.max(0, Number(customFoodForm.kcalPer100g) || 0)
    const protein = Math.max(0, Number(customFoodForm.proteinPer100g) || 0)
    const carbs = Math.max(0, Number(customFoodForm.carbsPer100g) || 0)
    const fat = Math.max(0, Number(customFoodForm.fatPer100g) || 0)
    const servingGrams = Math.max(10, Number(customFoodForm.servingGrams) || 100)

    const product = {
      barcode: unregisteredBarcode,
      nameFa: customFoodForm.brand ? `${customFoodForm.brand} - ${customFoodForm.nameFa}` : customFoodForm.nameFa,
      brand: customFoodForm.brand,
      icon: '📦',
      kcalPer100g: kcal,
      proteinPer100g: protein,
      carbsPer100g: carbs,
      fatPer100g: fat,
      servingGrams,
      source: 'user_contributed',
    }

    saveCachedProduct(unregisteredBarcode, product)
    addRecentScan(product)
    refreshRecents()

    // Sync crowdsource barcode to backend asynchronously (non-blocking)
    try {
      fetch('/api/calorie/barcode', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          barcode: unregisteredBarcode,
          nameFa: product.nameFa,
          brand: product.brand,
          kcalPer100g: product.kcalPer100g,
          proteinPer100g: product.proteinPer100g,
          carbsPer100g: product.carbsPer100g,
          fatPer100g: product.fatPer100g,
          servingGrams: product.servingGrams,
        }),
      }).catch(() => {})
    } catch {
      // offline or server unavailable
    }

    const nut = calcNutrients(product, servingGrams)
    const cartItem = {
      id: `scan_cart_${Date.now()}`,
      foodId: `bc_${unregisteredBarcode}`,
      barcode: unregisteredBarcode,
      nameFa: product.nameFa,
      brand: product.brand || '',
      kcalPer100g: product.kcalPer100g,
      proteinPer100g: product.proteinPer100g,
      carbsPer100g: product.carbsPer100g,
      fatPer100g: product.fatPer100g,
      amount: 1,
      unit: 'بسته',
      grams: servingGrams,
      kcal: nut.kcal,
      protein: nut.protein,
      carbs: nut.carbs,
      fat: nut.fat,
      icon: '📦',
    }
    setMultiScanCart(prev => [cartItem, ...prev])
    setUnregisteredBarcode(null)
    setStage('camera')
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
          handleBarcodeFound(hit.code)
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
              handleBarcodeFound(hit.code)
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

  // Adjust item grams with slider or step buttons
  const handleUpdateItemGrams = (id, newGrams) => {
    const clamped = Math.max(10, Math.min(600, newGrams))
    setPlateItems(prev =>
      prev.map(it => {
        if (it.id !== id) return it
        const nut = calcNutrients(it, clamped)
        return { ...it, ...nut }
      })
    )
  }

  const handleDeleteItem = (id) => {
    setPlateItems(prev => prev.filter(it => it.id !== id))
  }

  // Quick Add Item from Food Database
  const handleAddFoodToPlate = (food) => {
    const defaultGrams = food.defaultAmount && food.defaultUnit === 'grams' ? food.defaultAmount : 100
    const nut = calcNutrients(food, defaultGrams)
    const newItem = {
      id: `item_manual_${food.id}_${Date.now()}`,
      foodId: food.id,
      nameFa: food.nameFa,
      icon: food.icon || '🍲',
      amount: food.defaultAmount || 1,
      unit: food.defaultUnit || 'سهم',
      grams: defaultGrams,
      kcalPer100g: food.kcalPer100g,
      proteinPer100g: food.proteinPer100g,
      carbsPer100g: food.carbsPer100g,
      fatPer100g: food.fatPer100g,
      ...nut,
    }

    if (scanMode === 'barcode') {
      setMultiScanCart(prev => [newItem, ...prev])
    } else {
      setPlateItems(prev => [...prev, newItem])
    }
    setShowAddMenu(false)
    setSearchQuery('')
  }

  // Add from Recent Scans
  const handleAddFromRecents = (prod) => {
    const g = prod.servingGrams || 100
    const nut = calcNutrients(prod, g)
    const cartItem = {
      id: `rec_${Date.now()}_${Math.random()}`,
      foodId: `bc_${prod.barcode || Date.now()}`,
      barcode: prod.barcode || '',
      nameFa: prod.nameFa,
      brand: prod.brand || '',
      kcalPer100g: prod.kcalPer100g || 0,
      proteinPer100g: prod.proteinPer100g || 0,
      carbsPer100g: prod.carbsPer100g || 0,
      fatPer100g: prod.fatPer100g || 0,
      amount: 1,
      unit: 'سهم',
      grams: g,
      kcal: nut.kcal,
      protein: nut.protein,
      carbs: nut.carbs,
      fat: nut.fat,
      icon: prod.icon || '📦',
    }
    setMultiScanCart(prev => [cartItem, ...prev])
    playScanFeedback()
  }

  // Update grams for an item in multi-scan cart
  const handleUpdateCartGrams = (itemId, deltaGrams) => {
    setMultiScanCart(prev =>
      prev.map(item => {
        if (item.id !== itemId) return item
        const newGrams = Math.max(10, (item.grams || 100) + deltaGrams)
        const nut = calcNutrients(item, newGrams)
        return {
          ...item,
          grams: newGrams,
          kcal: nut.kcal,
          protein: nut.protein,
          carbs: nut.carbs,
          fat: nut.fat,
        }
      })
    )
  }

  // Filter foods for quick add modal
  const filteredQuickFoods = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) {
      return FOOD_DATABASE.slice(0, 10)
    }
    return FOOD_DATABASE.filter(
      f => f.nameFa?.toLowerCase().includes(q) || f.categoryFa?.toLowerCase().includes(q)
    ).slice(0, 12)
  }, [searchQuery])

  // Dynamic totals for plate items
  const currentPlateTotals = useMemo(() => {
    const tot = plateItems.reduce(
      (acc, it) => {
        acc.kcal += it.kcal || 0
        acc.protein += it.protein || 0
        acc.carbs += it.carbs || 0
        acc.fat += it.fat || 0
        return acc
      },
      { kcal: 0, protein: 0, carbs: 0, fat: 0 }
    )
    tot.protein = Number(tot.protein.toFixed(1))
    tot.carbs = Number(tot.carbs.toFixed(1))
    tot.fat = Number(tot.fat.toFixed(1))
    return tot
  }, [plateItems])

  // Multi-scan cart totals
  const multiScanTotals = useMemo(() => {
    const tot = multiScanCart.reduce(
      (acc, it) => {
        acc.kcal += it.kcal || 0
        acc.protein += it.protein || 0
        acc.carbs += it.carbs || 0
        acc.fat += it.fat || 0
        return acc
      },
      { kcal: 0, protein: 0, carbs: 0, fat: 0 }
    )
    tot.protein = Number(tot.protein.toFixed(1))
    tot.carbs = Number(tot.carbs.toFixed(1))
    tot.fat = Number(tot.fat.toFixed(1))
    return tot
  }, [multiScanCart])

  // Feature 3: Daily Goals Sync Comparison
  const currentSessionKcal = scanMode === 'barcode' ? multiScanTotals.kcal : currentPlateTotals.kcal
  const remainingKcalBefore = Math.max(0, targetKcal - (dayTotals.kcal || 0))
  const remainingKcalAfter = remainingKcalBefore - currentSessionKcal

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex flex-col justify-end md:justify-center items-center p-0 md:p-4 select-none"
      style={{ direction: 'rtl' }}
    >
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 40 }}
        className="card select-none w-full max-w-lg rounded-t-3xl md:rounded-3xl p-0 overflow-hidden shadow-2xl flex flex-col max-h-[92vh]"
      >
        {/* Modal Header */}
        <div className="p-4 border-b border-black/5 dark:border-white/5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <CardIcon name="camera" tone="emerald" size="md" />
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-[15px] font-black text-[var(--label)] m-0 leading-tight">
                  اسکن هوشمند با دوربین
                </h2>
                <span className="text-[9.5px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                  لوکال و بدون هزینه
                </span>
              </div>
              <p className="text-[11px] text-[var(--label-2)] font-medium mt-0.5">
                {scanMode === 'barcode'
                  ? 'اسکن چندتایی بارکد، بانک آفلاین و ثبت مشارکتی'
                  : 'تفکیک اجزای بشقاب و تخمین کالری روی گوشی'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="iconbtn cursor-pointer"
          >
            <Icon name="xmark" size={16} />
          </button>
        </div>

        {/* Feature 3: Live Daily Goal Sync Strip */}
        <GoalSyncStrip
          dayTotals={dayTotals}
          targetKcal={targetKcal}
          remainingKcalAfter={remainingKcalAfter}
        />

        {/* Slot Selector Strip */}
        <SlotSelectorStrip selectedSlot={selectedSlot} onSelectSlot={setSelectedSlot} />

        {/* Body content based on stage */}
        <div className="p-5 overflow-y-auto flex-1">
          {stage === 'camera' && (
            <div className="flex flex-col items-center">
              {/* Camera Viewfinder */}
                <ScanViewfinder
                  videoRef={videoRef}
                  isCameraActive={isCameraActive}
                  cameraError={cameraError}
                  hasTorch={hasTorch}
                  torchOn={torchOn}
                  onToggleTorch={handleToggleTorch}
                  hasZoom={hasZoom}
                  zoomLevel={zoomLevel}
                  onToggleZoom={handleToggleZoom}
                  onFlipCamera={handleFlipCamera}
                  scanMode={scanMode}
                />

              {/* Error message */}
              {errorMsg && (
                <div className="mt-3 p-2 rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400 text-xs text-center font-bold border border-rose-500/20 w-full">
                  {errorMsg}
                </div>
              )}

              {/* Mode switch */}
              <ScanModeSwitch
                scanMode={scanMode}
                onSelectMode={mode => {
                  setScanMode(mode)
                  setErrorMsg('')
                }}
              />

              {/* Feature 4: Multi-Scan Live Basket Tray (when scanning barcodes) */}
              {scanMode === 'barcode' && multiScanCart.length > 0 && (
                <MultiScanBasket
                  cart={multiScanCart}
                  totals={multiScanTotals}
                  selectedSlot={selectedSlot}
                  onUpdateGrams={handleUpdateCartGrams}
                  onRemove={id => setMultiScanCart(prev => prev.filter(c => c.id !== id))}
                  onConfirm={() => {
                    onConfirmLog(selectedSlot, multiScanCart)
                    onClose()
                  }}
                />
              )}

              {/* Feature 2: Recent Scans Quick-Add Bar */}
              {recentScans.length > 0 && (
                <RecentScansBar recents={recentScans} onAdd={handleAddFromRecents} />
              )}

              {/* Action Buttons */}
              <CaptureActions
                fileInputRef={fileInputRef}
                onFileUpload={handleFileUpload}
                onCapture={handleCaptureFromCamera}
                scanMode={scanMode}
              />
            </div>
          )}

          {/* Feature 1: Crowdsourcing Modal for Unknown Barcode */}
          {unregisteredBarcode && (
            <UnknownBarcodeForm
              barcode={unregisteredBarcode}
              form={customFoodForm}
              onChangeField={(field, value) => setCustomFoodForm(prev => ({ ...prev, [field]: value }))}
              onCancel={() => {
                setUnregisteredBarcode(null)
                setStage('camera')
              }}
              onSave={handleSaveUnknownBarcode}
            />
          )}

          {stage === 'analyzing' && <AnalyzingStage analysisStep={analysisStep} />}

          {stage === 'result' && scanMode === 'plate' && scanResult && (
            <PlateResult
              scanResult={scanResult}
              plateItems={plateItems}
              totals={currentPlateTotals}
              quickFoods={filteredQuickFoods}
              showAddMenu={showAddMenu}
              onToggleAddMenu={() => setShowAddMenu(!showAddMenu)}
              searchQuery={searchQuery}
              onSearchQuery={setSearchQuery}
              onAddFood={handleAddFoodToPlate}
              onUpdateGrams={handleUpdateItemGrams}
              onDeleteItem={handleDeleteItem}
              onRescan={() => setStage('camera')}
              onConfirm={() => {
                onConfirmLog(selectedSlot, plateItems)
                onClose()
              }}
              selectedSlot={selectedSlot}
            />
          )}
        </div>
      </motion.div>
    </div>
  )
}
