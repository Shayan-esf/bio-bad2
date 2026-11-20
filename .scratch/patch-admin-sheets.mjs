import fs from 'node:fs'

const file = 'frontend/src/views/admin/tabs/AdminSubscriptionReceiptsPanel.jsx'
let text = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n')

const swap = (from, to) => {
  if (!text.includes(from)) throw new Error('missing: ' + from.slice(0, 100))
  text = text.split(from).join(to)
}

swap(
  `import { DEFAULT_ADMIN_BANK_INFO } from '@domains/subscription/components/SubscriptionReceiptModal.jsx'`,
  `import { DEFAULT_ADMIN_BANK_INFO } from '@domains/subscription/components/SubscriptionReceiptModal.jsx'\nimport { TextArea } from '@shared/ui/controls.jsx'\nimport { useUI } from '@store/ui/useUI.js'`
)

swap(
  `}) {\n  const [filter, setFilter] = useState('all') // all | pending | approved | rejected\n  const [search, setSearch] = useState('')\n  const [selectedImage, setSelectedImage] = useState(null)\n  const [rejectingReceipt, setRejectingReceipt] = useState(null)\n  const [rejectReason, setRejectReason] = useState('')\n  const [showBankSettings, setShowBankSettings] = useState(false)`,
  `}) {\n  const openSheet = useUI(s => s.openSheet)\n  const [filter, setFilter] = useState('all') // all | pending | approved | rejected\n  const [search, setSearch] = useState('')\n  const [showBankSettings, setShowBankSettings] = useState(false)`
)

swap(
  `  const handleConfirmReject = () => {\n    if (!rejectingReceipt) return\n    onReject?.(rejectingReceipt, rejectReason)\n    setRejectingReceipt(null)\n    setRejectReason('')\n  }\n\n`,
  ``
)

swap(
  `onClick={() => setSelectedImage(r.receiptImage)}`,
  `onClick={() => openSheet(close => <ReceiptImageSheet src={r.receiptImage} close={close} />, { kind: 'center' })}`
)

swap(
  `onClick={() => setRejectingReceipt(r)}`,
  `onClick={() => openSheet(close => (\n                        <RejectReceiptSheet\n                          receipt={r}\n                          close={close}\n                          onConfirm={reason => {\n                            onReject?.(r, reason)\n                            close()\n                          }}\n                        />\n                      ))}`
)

const cut = text.indexOf('      {/* Image Zoom Modal */}')
if (cut === -1) throw new Error('image modal marker not found')
text = text.slice(0, cut)

text += `    </div>
  )
}

// The image preview and the rejection prompt are sheets, not private full-screen layers:
// the console's sheet host has to stay above them (architecture/admin-overlays.test.js).
function ReceiptImageSheet({ src, close }) {
  return (
    <>
      <h3>تصویر فیش واریزی</h3>
      <div
        style={{
          borderRadius: 16,
          overflow: 'hidden',
          border: '1px solid var(--sep)',
          background: 'var(--surface-2)',
        }}
      >
        <img
          src={src}
          alt="رسید واریز"
          style={{ width: '100%', maxHeight: '58vh', objectFit: 'contain', display: 'block' }}
        />
      </div>
      <button type="button" className="btn primary" style={{ width: '100%', marginTop: 12 }} onClick={close}>
        بستن
      </button>
    </>
  )
}

function RejectReceiptSheet({ receipt, onConfirm, close }) {
  const [reason, setReason] = useState('')

  return (
    <>
      <h3>رد فیش واریزی</h3>
      <p className="muted small" style={{ marginBottom: 10 }}>
        {receipt.userName} · پیگیری {toPersianDigits(receipt.refNumber || '—')}
      </p>
      <p style={{ marginBottom: 8, fontSize: 12, color: 'var(--label-2)' }}>
        دلیل رد فیش را بنویسید تا در پنل کاربر ثبت شود.
      </p>
      <TextArea
        rows={3}
        value={reason}
        onChange={e => setReason(e.target.value)}
        placeholder="مثلاً عدم تطابق مبلغ واریزی یا تصویر ناخوانا"
        style={{ marginBottom: 12 }}
      />
      <div style={{ display: 'flex', gap: 8 }}>
        <button type="button" className="btn secondary" style={{ flex: 1 }} onClick={close}>
          انصراف
        </button>
        <button
          type="button"
          className="btn danger"
          style={{ flex: 1 }}
          onClick={() => {
            onConfirm(reason)
            close()
          }}
        >
          ثبت رد فیش
        </button>
      </div>
    </>
  )
}
`

if (/position:\s*['"]fixed['"][^}]*inset:\s*0/s.test(text)) throw new Error('fixed layer still present')
if (/zIndex:\s*(?:1\d{2,}|[2-9]\d{2,})/.test(text)) throw new Error('high z-index still present')

fs.writeFileSync(file, text)
console.log('patched', file)
