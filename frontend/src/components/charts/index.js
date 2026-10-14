// Data drawing: the weight/effort curve, the activity heatmap and the muscle body map. The
// geometry and the maths live in lib/; these only draw them.
//
// Files inside components/ never import this barrel; only code outside components/ does:
//
//   import { LineChart, BodyMap } from '../components/charts'
export { default as LineChart } from './LineChart.jsx'
export { default as Heatmap } from './Heatmap.jsx'
export { default as BodyMap, BodyMapLegend } from './BodyMap.jsx'
