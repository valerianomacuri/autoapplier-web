import { useCallback, useLayoutEffect, useRef, useState } from 'react'

const THRESHOLD_PX = 80

/** Mantiene el scroll al fondo solo si el usuario ya estaba abajo; expone `showButton` para volver. */
export function useAutoScroll<T extends HTMLElement>(trigger: unknown) {
  const ref = useRef<T>(null)
  const stick = useRef(true)
  const [showButton, setShowButton] = useState(false)

  const onScroll = useCallback(() => {
    const el = ref.current
    if (!el) return
    const nearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < THRESHOLD_PX
    stick.current = nearBottom
    setShowButton(!nearBottom)
  }, [])

  useLayoutEffect(() => {
    const el = ref.current
    if (el && stick.current) el.scrollTop = el.scrollHeight
  }, [trigger])

  const scrollToBottom = useCallback(() => {
    const el = ref.current
    if (!el) return
    stick.current = true
    el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' })
    setShowButton(false)
  }, [])

  return { ref, onScroll, showButton, scrollToBottom }
}
