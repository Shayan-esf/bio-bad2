const fs = require('fs')

const file = 'src/domains/nutrition/flows/FoodScanFlow.jsx'
const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/)

// [fromLine, toLine, replacementLines] applied bottom-up so earlier numbers stay valid
const ops = [
  [
    1104,
    1303,
    [
      '          {stage === \'result\' && scanMode === \'plate\' && scanResult && (',
      '            <PlateResult',
      '              scanResult={scanResult}',
      '              plateItems={plateItems}',
      '              totals={currentPlateTotals}',
      '              quickFoods={filteredQuickFoods}',
      '              showAddMenu={showAddMenu}',
      '              onToggleAddMenu={() => setShowAddMenu(!showAddMenu)}',
      '              searchQuery={searchQuery}',
      '              onSearchQuery={setSearchQuery}',
      '              onAddFood={handleAddFoodToPlate}',
      '              onUpdateGrams={handleUpdateItemGrams}',
      '              onDeleteItem={handleDeleteItem}',
      '              onRescan={() => setStage(\'camera\')}',
      '              onConfirm={() => {',
      '                onConfirmLog(selectedSlot, plateItems)',
      '                onClose()',
      '              }}',
      '              selectedSlot={selectedSlot}',
      '            />',
      '          )}',
    ],
  ],
  [
    1054,
    1102,
    ['          {stage === \'analyzing\' && <AnalyzingStage analysisStep={analysisStep} />}'],
  ],
  [
    934,
    1052,
    [
      '          {unregisteredBarcode && (',
      '            <UnknownBarcodeForm',
      '              barcode={unregisteredBarcode}',
      '              form={customFoodForm}',
      '              onChangeField={(field, value) => setCustomFoodForm(prev => ({ ...prev, [field]: value }))}',
      '              onCancel={() => {',
      '                setUnregisteredBarcode(null)',
      '                setStage(\'camera\')',
      '              }}',
      '              onSave={handleSaveUnknownBarcode}',
      '            />',
      '          )}',
    ],
  ],
  [
    900,
    929,
    [
      '              <CaptureActions',
      '                fileInputRef={fileInputRef}',
      '                onFileUpload={handleFileUpload}',
      '                onCapture={handleCaptureFromCamera}',
      '                scanMode={scanMode}',
      '              />',
    ],
  ],
  [
    873,
    897,
    [
      '              {recentScans.length > 0 && (',
      '                <RecentScansBar recents={recentScans} onAdd={handleAddFromRecents} />',
      '              )}',
    ],
  ],
  [
    798,
    870,
    [
      '              {scanMode === \'barcode\' && multiScanCart.length > 0 && (',
      '                <MultiScanBasket',
      '                  cart={multiScanCart}',
      '                  totals={multiScanTotals}',
      '                  selectedSlot={selectedSlot}',
      '                  onUpdateGrams={handleUpdateCartGrams}',
      '                  onRemove={id => setMultiScanCart(prev => prev.filter(c => c.id !== id))}',
      '                  onConfirm={() => {',
      '                    onConfirmLog(selectedSlot, multiScanCart)',
      '                    onClose()',
      '                  }}',
      '                />',
      '              )}',
    ],
  ],
  [
    764,
    795,
    [
      '              <ScanModeSwitch',
      '                scanMode={scanMode}',
      '                onSelectMode={mode => {',
      '                  setScanMode(mode)',
      '                  setErrorMsg(\'\')',
      '                }}',
      '              />',
    ],
  ],
  [
    671,
    754,
    [
      '                <ScanViewfinder',
      '                  videoRef={videoRef}',
      '                  isCameraActive={isCameraActive}',
      '                  cameraError={cameraError}',
      '                  hasTorch={hasTorch}',
      '                  torchOn={torchOn}',
      '                  onToggleTorch={handleToggleTorch}',
      '                  hasZoom={hasZoom}',
      '                  zoomLevel={zoomLevel}',
      '                  onToggleZoom={handleToggleZoom}',
      '                  onFlipCamera={handleFlipCamera}',
      '                  scanMode={scanMode}',
      '                />',
    ],
  ],
  [
    642,
    664,
    ['        <SlotSelectorStrip selectedSlot={selectedSlot} onSelectSlot={setSelectedSlot} />'],
  ],
  [
    617,
    639,
    [
      '        <GoalSyncStrip',
      '          dayTotals={dayTotals}',
      '          targetKcal={targetKcal}',
      '          remainingKcalAfter={remainingKcalAfter}',
      '        />',
    ],
  ],
]

for (const [from, to, repl] of ops) {
  lines.splice(from - 1, to - from + 1, ...repl)
}

fs.writeFileSync(file, lines.join('\n'), 'utf8')
console.log('lines now', lines.length)
