import { useState, useRef, useEffect, useCallback, useMemo } from 'react'
import { motion } from 'framer-motion'
import { useStore } from '@store/core/useStore.js'
import { FOOD_DATABASE } from '@shared/lib/nutrition/calorie-dataset.js'
import { GoalSyncStrip, SlotSelectorStrip } from './food-scan/strips.jsx'
import { UnknownBarcodeForm } from './food-scan/unknown-barcode.jsx'
import { AnalyzingStage } from './food-scan/analyzing-stage.jsx'
import { PlateResult } from './food-scan/plate-result.jsx'
import { LabelResult } from './food-scan/LabelResult.jsx'
import { HealthCompatibilityBanner } from './food-scan/HealthCompatibilityBanner.jsx'
import { ScanCameraStage, ScanHeader } from './food-scan/ScanCameraStage.jsx'
import { useScanCamera } from './food-scan/useScanCamera.js'
import { useScanCapture } from './food-scan/useScanCapture.js'
import { fetchProductByBarcode, calcNutrients, getRecentScans, playScanFeedback } from '../lib/calorie/food-scanner.js'
import { evaluateFoodCompatibility, extractUserHealthProfile } from '../lib/calorie/health-compatibility.js'
import { localReminders } from '../lib/medication/local-routine.js'
import {
  barcodeCartItem,
  recentCartItem,
  customBarcodeProduct,
  customBarcodeCartItem,
  manualFoodItem,
  sumItemNutrients,
} from '../lib/calorie/scan-items.js'
import { contributeBarcodeProduct } from '../lib/calorie/barcode-crowdsource.js'

const EMPTY_CUSTOM_FORM = {
  nameFa: '',
  brand: '',
  kcalPer100g: '',
  proteinPer100g: '',
  carbsPer100g: '',
  fatPer100g: '',
  servingGrams: 100,
  allergensTags: [],
  iranTrafficLight: {},
}

// Orchestrates the scan: which stage is showing, what the basket and plate hold, and how a hit
// from the camera or a picked food lands in one of them.
export default function FoodScanFlow({
  initialSlot = 'lunch',
  dayTotals = { kcal: 0, protein: 0, carbs: 0, fat: 0 },
  targetKcal = 2000,
  onClose,
  onConfirmLog,
}) {
  const S = useStore(s => s.S)
  const healthProfile = useMemo(() => {
    const activeReminderNames = localReminders().filter(r => r && r.active !== false && r.name).map(r => r.name)
    return extractUserHealthProfile(S, activeReminderNames)
  }, [S])

  const [selectedSlot, setSelectedSlot] = useState(initialSlot)
  const [scanMode, setScanMode] = useState('plate') // 'plate' | 'barcode' | 'label'
  const [stage, setStage] = useState('camera') // 'camera' | 'analyzing' | 'result'
  const [capturedImage, setCapturedImage] = useState(null)
  const [scanResult, setScanResult] = useState(null)
  const [labelResult, setLabelResult] = useState(null)
  const [barcodeProduct, setBarcodeProduct] = useState(null)
  const [barcodeGrams, setBarcodeGrams] = useState(100)
  const [plateItems, setPlateItems] = useState([])
  const [errorMsg, setErrorMsg] = useState('')

  // Feature 4: Multi-Scan Cart / Basket Mode
  const [multiScanCart, setMultiScanCart] = useState([])
  const [isMultiScanMode, setIsMultiScanMode] = useState(true)

  // Feature 1: Unknown Barcode Crowdsource Form
  const [unregisteredBarcode, setUnregisteredBarcode] = useState(null)
  const [customFoodForm, setCustomFoodForm] = useState(EMPTY_CUSTOM_FORM)

  // Feature 2: Recent Scans Drawer & Quick DB Add
  const [recentScans, setRecentScans] = useState([])
  const [showAddMenu, setShowAddMenu] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')

  // Refresh recent scans
  const refreshRecents = useCallback(() => {
    setRecentScans(getRecentScans())
  }, [])

  useEffect(() => {
    refreshRecents()
  }, [refreshRecents])

  const barcodeFoundRef = useRef(null)
  const camera = useScanCamera({
    stage,
    scanMode,
    onBarcodeFound: code => barcodeFoundRef.current?.(code),
  })
  const { videoRef, stopCamera } = camera

  const { fileInputRef, handleCaptureFromCamera, handleFileUpload } = useScanCapture({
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
    onBarcodeFound: code => barcodeFoundRef.current?.(code),
  })

  // Process found barcode
  const handleBarcodeFound = async (code) => {
    setErrorMsg('')
    try {
      const prod = await fetchProductByBarcode(code)
      if (prod && !prod.isUnregistered) {
        if (isMultiScanMode && stage === 'camera') {
          // Direct add to multi-scan cart without closing camera!
          const compatibility = evaluateFoodCompatibility(prod, healthProfile)
          setMultiScanCart(prev => [{ ...barcodeCartItem(prod), compatibility }, ...prev])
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
        setCustomFoodForm({ ...EMPTY_CUSTOM_FORM })
      }
    } catch {
      setErrorMsg('خطا در دریافت مشخصات بارکد')
    }
  }
  barcodeFoundRef.current = handleBarcodeFound

  // Save unknown barcode manually (Feature 1)
  const handleSaveUnknownBarcode = () => {
    if (!customFoodForm.nameFa.trim()) {
      setErrorMsg('لطفاً نام محصول را وارد کنید.')
      return
    }
    const product = customBarcodeProduct(customFoodForm, unregisteredBarcode)

    contributeBarcodeProduct(product)
    refreshRecents()

    setMultiScanCart(prev => [customBarcodeCartItem(product, unregisteredBarcode, product.servingGrams), ...prev])
    setUnregisteredBarcode(null)
    setStage('camera')
  }

  // The colour match offers runners-up; picking one swaps the detected dish for that food row.
  const handlePickAlternative = (alt) => {
    setPlateItems(prev =>
      prev.map((it, idx) =>
        idx === 0
          ? { ...alt, id: it.id, foodId: alt.id, amount: 1, unit: 'بشقاب', ...calcNutrients(alt, it.grams) }
          : it
      )
    )
    setScanResult(prev =>
      prev ? { ...prev, dishId: alt.id, dishNameFa: alt.nameFa, icon: alt.icon } : prev
    )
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
    const newItem = manualFoodItem(food)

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
    setMultiScanCart(prev => [recentCartItem(prod), ...prev])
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
  const currentPlateTotals = useMemo(() => sumItemNutrients(plateItems), [plateItems])

  // Live Conscious Choice compatibility for plate items & barcode cart
  const plateCompatibility = useMemo(() => {
    if (!scanResult && plateItems.length === 0) return null
    return evaluateFoodCompatibility(
      { dishNameFa: scanResult?.dishNameFa, items: plateItems },
      healthProfile,
    )
  }, [scanResult, plateItems, healthProfile])

  const cartWithCompatibility = useMemo(() => (
    multiScanCart.map(item => ({
      ...item,
      compatibility: evaluateFoodCompatibility(item, healthProfile),
    }))
  ), [multiScanCart, healthProfile])

  const cartCompatibility = useMemo(() => {
    if (multiScanCart.length === 0) return null
    return evaluateFoodCompatibility({ items: multiScanCart }, healthProfile)
  }, [multiScanCart, healthProfile])

  // Multi-scan cart totals
  const multiScanTotals = useMemo(() => sumItemNutrients(multiScanCart), [multiScanCart])

  // Feature 3: Daily Goals Sync Comparison
  const currentSessionKcal = scanMode === 'barcode' ? multiScanTotals.kcal : currentPlateTotals.kcal
  const remainingKcalBefore = Math.max(0, targetKcal - (dayTotals.kcal || 0))
  const remainingKcalAfter = remainingKcalBefore - currentSessionKcal

  // Slot + goal are what the scan is FOR, so they only show once something can be logged: a plate
  // result, or a barcode basket the camera stage is still filling.
  const showLogControls = stage !== 'camera' || (scanMode === 'barcode' && multiScanCart.length > 0)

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
        <ScanHeader scanMode={scanMode} onClose={onClose} />

        {/* Slot + goal are what the scan is FOR, so they only show once something can be logged. */}
        {showLogControls && (
          <div className="px-4 py-2 bg-[var(--surface-3)] border-b border-black/5 dark:border-white/5 flex items-center justify-between gap-3">
            <SlotSelectorStrip selectedSlot={selectedSlot} onSelectSlot={setSelectedSlot} />
            <GoalSyncStrip
              targetKcal={targetKcal}
              remainingKcalAfter={remainingKcalAfter}
            />
          </div>
        )}

        {/* Body content based on stage */}
        <div className="p-5 overflow-y-auto flex-1">
          {stage === 'camera' && (
            <>
              {scanMode === 'barcode' && cartCompatibility && cartCompatibility.hasProfileData && cartCompatibility.verdict !== 'safe' && (
                <HealthCompatibilityBanner compatibility={cartCompatibility} compact />
              )}
              <ScanCameraStage
              camera={camera}
              scanMode={scanMode}
              onSelectMode={mode => {
                setScanMode(mode)
                setErrorMsg('')
              }}
              errorMsg={errorMsg}
              cart={scanMode === 'barcode' ? cartWithCompatibility : []}
              cartTotals={multiScanTotals}
              selectedSlot={selectedSlot}
              onUpdateCartGrams={handleUpdateCartGrams}
              onRemoveCartItem={id => setMultiScanCart(prev => prev.filter(c => c.id !== id))}
              onConfirmCart={() => {
                onConfirmLog(selectedSlot, multiScanCart)
                onClose()
              }}
              recentScans={scanMode === 'barcode' ? recentScans : []}
              onAddFromRecents={handleAddFromRecents}
              fileInputRef={fileInputRef}
              onFileUpload={handleFileUpload}
              onCapture={handleCaptureFromCamera}
            />
            </>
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

          {stage === 'analyzing' && <AnalyzingStage capturedImage={capturedImage} />}

          {stage === 'result' && scanMode === 'plate' && scanResult && (
            <PlateResult
              scanResult={scanResult}
              capturedImage={capturedImage}
              plateItems={plateItems}
              totals={currentPlateTotals}
              compatibility={plateCompatibility}
              quickFoods={filteredQuickFoods}
              showAddMenu={showAddMenu}
              onToggleAddMenu={() => setShowAddMenu(!showAddMenu)}
              searchQuery={searchQuery}
              onSearchQuery={setSearchQuery}
              onAddFood={handleAddFoodToPlate}
              onUpdateGrams={handleUpdateItemGrams}
              onDeleteItem={handleDeleteItem}
              onPickAlternative={handlePickAlternative}
              onRescan={() => {
                setErrorMsg('')
                setStage('camera')
              }}
              onConfirm={() => {
                onConfirmLog(selectedSlot, plateItems)
                onClose()
              }}
              selectedSlot={selectedSlot}
            />
          )}

          {stage === 'result' && scanMode === 'label' && labelResult && (
            <LabelResult
              labelResult={labelResult}
              capturedImage={capturedImage}
              compatibility={labelResult.compatibility}
              selectedSlot={selectedSlot}
              onRescan={() => {
                setErrorMsg('')
                setLabelResult(null)
                setStage('camera')
              }}
              onConfirmItem={item => {
                onConfirmLog(selectedSlot, [item])
                onClose()
              }}
            />
          )}
        </div>
      </motion.div>
    </div>
  )
}
