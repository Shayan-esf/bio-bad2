// The check-in code and the two ways to read one: a <canvas> that renders it, and the browser
// camera sheet that scans it (the app build uses ML Kit's own UI — see lib/app/scan.js).
//
// Files inside components/ never import this barrel; only code outside components/ does:
//
//   import { QrCanvas, CameraScan } from '../components/qr'
export { default as QrCanvas } from './QrCanvas.jsx'
export { default as CameraScan } from './CameraScan.jsx'
