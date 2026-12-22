import { useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import './addon-marketplace.css'

export default function AddonArtwork({ id, icon = 'sparkles', size = 64, loading = 'lazy', className = '' }) {
  const [failedId, setFailedId] = useState(null)

  return (
    <span className={`addon-artwork ${className}`} style={{ '--art-size': `${size}px` }} aria-hidden="true">
      {!id || failedId === id ? (
        <Icon name={icon} size={Math.round(size * 0.42)} />
      ) : (
        <img
          src={`${import.meta.env.BASE_URL}img/addon-market/${id}.webp`}
          alt=""
          width={size}
          height={size}
          loading={loading}
          decoding="async"
          onError={() => setFailedId(id)}
        />
      )}
    </span>
  )
}
