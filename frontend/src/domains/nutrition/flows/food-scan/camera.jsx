import Icon from '@shared/ui/Icon.jsx'

export function ScanViewfinder({
  videoRef,
  isCameraActive,
  cameraError,
  hasTorch,
  torchOn,
  onToggleTorch,
  hasZoom,
  zoomLevel,
  onToggleZoom,
  onFlipCamera,
  onRetryCamera,
  scanMode,
}) {
  return (
    <div className="w-full aspect-square max-w-[290px] rounded-3xl bg-neutral-900 border-2 border-emerald-500/40 relative overflow-hidden flex flex-col items-center justify-center shadow-inner group">
      <video
        ref={videoRef}
        playsInline
        muted
        className={`w-full h-full object-cover ${isCameraActive ? 'block' : 'hidden'}`}
      />

      {!isCameraActive && (
        <div className="flex flex-col items-center p-4 text-center">
          <div className="w-14 h-14 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mb-3">
            <Icon name="camera" size={28} />
          </div>
          <p className="text-xs text-neutral-300 font-bold leading-relaxed">
            {cameraError || 'در حال راه‌اندازی دوربین...'}
          </p>
          {cameraError && onRetryCamera && (
            <button
              type="button"
              onClick={onRetryCamera}
              className="mt-3 px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white text-[11px] font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Icon name="arrowsRotate" size={12} />
              <span>تلاش مجدد</span>
            </button>
          )}
        </div>
      )}

      {/* Viewfinder Corners */}
      <div className="absolute top-4 left-4 w-6 h-6 border-t-2 border-l-2 border-emerald-400 pointer-events-none" />
      <div className="absolute top-4 right-4 w-6 h-6 border-t-2 border-r-2 border-emerald-400 pointer-events-none" />
      <div className="absolute bottom-4 left-4 w-6 h-6 border-b-2 border-l-2 border-emerald-400 pointer-events-none" />
      <div className="absolute bottom-4 right-4 w-6 h-6 border-b-2 border-r-2 border-emerald-400 pointer-events-none" />

      {/* Viewfinder Controls Overlay */}
      {isCameraActive && (
        <div className="absolute top-3 inset-x-3 flex items-center justify-between pointer-events-auto">
          {hasTorch ? (
            <button
              type="button"
              onClick={onToggleTorch}
              className={`w-9 h-9 rounded-full backdrop-blur-md flex items-center justify-center transition-all cursor-pointer ${
                torchOn
                  ? 'bg-amber-400 text-amber-950 shadow-md shadow-amber-400/30'
                  : 'bg-black/50 text-white/90 border border-white/20'
              }`}
              title="فلاش دوربین"
            >
              <Icon name="bolt" size={16} />
            </button>
          ) : (
            <div />
          )}

          <div className="flex items-center gap-2">
            {hasZoom && (
              <button
                type="button"
                onClick={onToggleZoom}
                className="px-2.5 py-1 rounded-full bg-black/50 backdrop-blur-md border border-white/20 text-white font-mono text-xs font-bold cursor-pointer"
              >
                {zoomLevel}x
              </button>
            )}

            <button
              type="button"
              onClick={onFlipCamera}
              className="w-9 h-9 rounded-full bg-black/50 backdrop-blur-md border border-white/20 text-white/90 flex items-center justify-center cursor-pointer active:scale-90 transition-transform"
              title="چرخش دوربین"
            >
              <Icon name="arrowsRotate" size={15} />
            </button>
          </div>
        </div>
      )}

      {isCameraActive && scanMode === 'barcode' && (
        <div className="absolute inset-x-6 top-1/2 -translate-y-1/2 h-0.5 bg-emerald-400/80 shadow-[0_0_12px_rgba(52,211,153,0.9)] animate-pulse pointer-events-none" />
      )}

      {isCameraActive && scanMode === 'plate' && (
        <div className="absolute bottom-3 inset-x-3 bg-black/55 backdrop-blur-md rounded-xl p-1.5 text-center text-[10.5px] text-neutral-200 font-bold pointer-events-none">
          بشقاب را در مرکز کادر قرار دهید
        </div>
      )}

      {scanMode === 'barcode' && (
        <div className="absolute bottom-3 inset-x-3 bg-black/60 backdrop-blur-md rounded-xl p-1.5 text-center text-[10.5px] text-emerald-300 font-bold">
          بارکدها را یکی‌یکی بگیرید؛ پشت‌سرهم ثبت می‌شوند
        </div>
      )}

      {scanMode === 'label' && (
        <div className="absolute bottom-3 inset-x-3 bg-black/60 backdrop-blur-md rounded-xl p-1.5 text-center text-[10.5px] text-amber-200 font-bold pointer-events-none">
          از جدول ترکیبات یا چراغ راهنمای پشت بسته‌بندی عکس بگیرید
        </div>
      )}
    </div>
  )
}

export function ScanModeSwitch({ scanMode, onSelectMode }) {
  return (
    <div className="flex items-center gap-1.5 p-1 rounded-xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5">
      <button
        type="button"
        onClick={() => onSelectMode('plate')}
        className={`px-3.5 py-1.5 rounded-lg text-xs transition-all cursor-pointer flex items-center gap-1.5 ${
          scanMode === 'plate'
            ? 'bg-[var(--surface)] text-[var(--label)] shadow-2xs font-black'
            : 'text-[var(--label-2)] font-bold'
        }`}
      >
        <Icon name="utensils" size={13} />
        <span>اسکن بشقاب غذا</span>
      </button>
      <button
        type="button"
        onClick={() => onSelectMode('barcode')}
        className={`px-3 py-1.5 rounded-lg text-xs transition-all cursor-pointer flex items-center gap-1.5 ${
          scanMode === 'barcode'
            ? 'bg-[var(--surface)] text-[var(--label)] shadow-2xs font-black'
            : 'text-[var(--label-2)] font-bold'
        }`}
      >
        <Icon name="barcode" size={13} />
        <span>بارکد</span>
      </button>
      <button
        type="button"
        onClick={() => onSelectMode('label')}
        className={`px-3 py-1.5 rounded-lg text-xs transition-all cursor-pointer flex items-center gap-1.5 ${
          scanMode === 'label'
            ? 'bg-[var(--surface)] text-[var(--label)] shadow-2xs font-black'
            : 'text-[var(--label-2)] font-bold'
        }`}
      >
        <Icon name="shield" size={13} />
        <span>انتخاب آگاهانه</span>
      </button>
    </div>
  )
}

export function CaptureActions({ fileInputRef, onFileUpload, onCapture, scanMode }) {
  return (
    <div className="flex items-center gap-3 mt-4 w-full">
      <input
        type="file"
        accept="image/*"
        ref={fileInputRef}
        onChange={onFileUpload}
        className="hidden"
      />

      <button
        type="button"
        onClick={onCapture}
        className="flex-1 py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm flex items-center justify-center gap-2 shadow-md shadow-emerald-600/20 transition-all cursor-pointer active:scale-98"
      >
        <Icon name="camera" size={18} />
        <span>
          {scanMode === 'barcode' ? 'اسکن بارکد در تصویر' : 'عکس بگیر و تخمین بزن'}
        </span>
      </button>

      <button
        type="button"
        onClick={() => fileInputRef.current?.click()}
        className="px-4 py-3.5 rounded-2xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] border border-black/5 dark:border-white/5 text-[var(--label)] font-black text-xs transition-colors cursor-pointer flex items-center gap-1.5"
        title="انتخاب عکس از گالری"
      >
        <Icon name="image" size={16} />
        <span>گالری</span>
      </button>
    </div>
  )
}
