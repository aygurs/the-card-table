'use client'

import dynamic from 'next/dynamic'
import { useEffect, useState } from 'react'

const MotionEffects = dynamic(() => import('./MotionEffects'), { ssr: false })

export default function PageMotion() {
  const [enabled, setEnabled] = useState(false)

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: no-preference)')
    const update = () => setEnabled(media.matches)
    update()
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])

  return enabled ? <MotionEffects /> : null
}
