import { useState, useEffect, useCallback, useMemo } from 'react'
import { fetchShopProduct } from '../lib/shop-api.js'

export function useShopProduct(id) {
  const [product, setProduct] = useState(null)
  const [related, setRelated] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [selectedOfferId, setSelectedOfferId] = useState(null)

  const load = useCallback(async () => {
    if (!id) return
    setLoading(true)
    setError(null)
    try {
      const data = await fetchShopProduct(id)
      setProduct(data.product)
      setRelated(data.related || [])
      const best = data.product?.seller || data.product?.offers?.[0]
      setSelectedOfferId(prev => {
        if (prev && data.product?.offers?.some(o => o.id === prev)) return prev
        return best?.id || null
      })
    } catch (err) {
      setError(err?.message || 'خطا در بارگذاری جزئیات محصول')
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => {
    load()
  }, [load])

  const selectedOffer = useMemo(
    () => product?.offers?.find(o => o.id === selectedOfferId) || product?.seller || product?.offers?.[0] || null,
    [product, selectedOfferId]
  )

  return {
    product,
    related,
    loading,
    error,
    selectedOffer,
    setSelectedOfferId,
    refresh: load
  }
}
