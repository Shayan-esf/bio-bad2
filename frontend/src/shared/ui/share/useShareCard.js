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
  const [state, setState] = useState(null)
  const open = useCallback((next) => setState({ card: next || {}, tabs: null, initialTabId: null }), [])
  const openTabs = useCallback((tabs, initialTabId = null) => {
    const list = Array.isArray(tabs) ? tabs.filter(Boolean) : []
    if (!list.length) return
    const first = list.find(t => t.id === initialTabId) || list[0]
    setState({ card: first.card || {}, tabs: list, initialTabId: first.id })
  }, [])
  const close = useCallback(() => setState(null), [])
  const isOpen = state !== null
  const studioProps = useMemo(() => ({
    isOpen,
    onClose: close,
    card: state?.card || {},
    tabs: state?.tabs || null,
    initialTabId: state?.initialTabId || null,
  }), [isOpen, close, state])
  return { card: state?.card ?? null, isOpen, open, openTabs, close, studioProps }
}