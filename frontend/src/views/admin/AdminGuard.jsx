import { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { useStore } from '../../store/core/useStore.js'
import { isLocalhost, loginAsLocalAdmin } from '../../lib/app/dev-auth.js'
import Admin from './Admin.jsx'
import Icon from '../../components/ui/Icon.jsx'

export default function AdminGuard() {
  const user = useStore(s => s.user)
  const [attempted, setAttempted] = useState(false)

  useEffect(() => {
    if (isLocalhost() && !user?.admin && !attempted) {
      setAttempted(true)
      loginAsLocalAdmin().catch(console.error)
    }
  }, [user?.admin, attempted])

  if (user?.admin) {
    return <Admin />
  }

  if (isLocalhost()) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] p-6 text-center">
        <div className="w-16 h-16 rounded-3xl bg-[#0284C7]/15 text-[#0284C7] flex items-center justify-center text-3xl mb-4">
          <Icon name="crown" />
        </div>
        <h2 className="text-xl font-black mb-2 text-[var(--label)]">پنل مدیریت ادمین</h2>
        <p className="text-sm text-[var(--label-2)] max-w-sm mb-6 leading-relaxed">
          درحال ورود خودکار به عنوان حساب مدیر لوکال‌هاست (شایان - مدیر)...
        </p>
        <button
          type="button"
          onClick={() => loginAsLocalAdmin()}
          className="px-5 py-2.5 rounded-2xl bg-[#0284C7] text-white font-bold text-sm shadow-md hover:bg-[#0369A1] transition-all cursor-pointer"
        >
          ورود با یک کلیک به عنوان مدیر
        </button>
      </div>
    )
  }

  return <Navigate to="/home" replace />
}
