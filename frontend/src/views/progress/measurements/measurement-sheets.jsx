import { useUI } from '@store/ui/useUI.js'
import { MeasurementLog, ManageMeasurements } from '@domains/stats/index.js'

export function measurementLogSheet(sourceDate = null) {
  return useUI.getState().openSheet(close => <MeasurementLog sourceDate={sourceDate} close={close} />)
}

export function manageMeasurementsSheet() {
  return useUI.getState().openSheet(close => <ManageMeasurements close={close} />)
}