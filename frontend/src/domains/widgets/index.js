// Public barrel for BioPad Home Screen Widgets & Quick Settings Tiles domain.
export {
  WIDGET_IDS,
  WIDGET_CATALOG,
  BIOPAD_WIDGET_PALETTE,
  fmtWidgetNum,
  fmtWidgetDecimal,
  buildWidgetSnapshot,
} from './lib/widget-snapshot.js'

export {
  renderWidgetPng,
  renderAllWidgetPngs,
} from './lib/widget-renderer.js'

export {
  syncHomeWidgets,
  canPinWidgets,
  pinHomeWidget,
  applyPendingWidgetLogs,
  drainPendingWidgetLogs,
  syncQuickTiles,
  canAddQuickTile,
  addQuickTile,
} from './platform/widgets-bridge.js'

export { default as WidgetShowcase } from './components/WidgetShowcase.jsx'
export { default as QuickTilesSheet } from './components/QuickTilesSheet.jsx'
export { default as SettingsWidgetsPage } from './components/SettingsWidgetsPage.jsx'
