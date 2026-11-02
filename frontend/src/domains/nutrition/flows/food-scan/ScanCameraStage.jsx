import Icon from '@shared/ui/Icon.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'
import { ScanViewfinder, ScanModeSwitch, CaptureActions } from './camera.jsx'
import { MultiScanBasket, RecentScansBar } from './basket.jsx'

// What sits behind the shutter: the viewfinder with its torch/zoom/flip controls, the mode switch,
// the live multi-scan basket, the recent bar and the capture/upload actions.
export function ScanCameraStage({
  camera,
  scanMode,
  onSelectMode,
  errorMsg,
  cart,
  cartTotals,
  selectedSlot,
  onUpdateCartGrams,
  onRemoveCartItem,
  onConfirmCart,
  recentScans,
  onAddFromRecents,
  fileInputRef,
  onFileUpload,
  onCapture,
}) {
  return (
    <div className="flex flex-col items-center">
      <ScanViewfinder
        videoRef={camera.videoRef}
        isCameraActive={camera.isCameraActive}
        cameraError={camera.cameraError}
        hasTorch={camera.hasTorch}
        torchOn={camera.torchOn}
        onToggleTorch={camera.handleToggleTorch}
        hasZoom={camera.hasZoom}
        zoomLevel={camera.zoomLevel}
        onToggleZoom={camera.handleToggleZoom}
        onFlipCamera={camera.handleFlipCamera}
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
        onSelectMode={onSelectMode}
      />

      {/* Feature 4: Multi-Scan Live Basket Tray (when scanning barcodes) */}
      {scanMode === 'barcode' && cart.length > 0 && (
        <MultiScanBasket
          cart={cart}
          totals={cartTotals}
          selectedSlot={selectedSlot}
          onUpdateGrams={onUpdateCartGrams}
          onRemove={onRemoveCartItem}
          onConfirm={onConfirmCart}
        />
      )}

      {/* Feature 2: Recent Scans Quick-Add Bar */}
      {recentScans.length > 0 && (
        <RecentScansBar recents={recentScans} onAdd={onAddFromRecents} />
      )}

      {/* Action Buttons */}
      <CaptureActions
        fileInputRef={fileInputRef}
        onFileUpload={onFileUpload}
        onCapture={onCapture}
        scanMode={scanMode}
      />
    </div>
  )
}

export function ScanHeader({ scanMode, onClose }) {
  return (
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
  )
}
