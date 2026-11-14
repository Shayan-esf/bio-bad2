import { useCallback, useMemo, useState } from 'react'

/**
 * Opens the share studio with a snapshot of the card the caller built. The snapshot is taken on
 * open so live page data changing underneath cannot re-layout a card the user is composing.
 *
 *   const share = useShareCard()
 *   <PageHeader onShare={() => share.open(buildCard())} />
 *   <ShareCardStudio {...share.studioProps} />
 */
export function useShareCard() {
  const [card, setCard] = useState(null)
  const open = useCallback((next) => setCard(next || {}), [])
  const close = useCallback(() => setCard(null), [])
  const isOpen = card !== null
  const studioProps = useMemo(() => ({ isOpen, onClose: close, card: card || {} }), [isOpen, close, card])
  return { card, isOpen, open, close, studioProps }
}