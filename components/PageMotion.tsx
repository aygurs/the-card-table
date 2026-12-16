'use client'

import { useEffect } from 'react'
import { usePathname } from 'next/navigation'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'

/** Page entrances and gentle scroll reveals. Native scrolling remains available
 * on touch devices and when the visitor requests reduced motion. */
export default function PageMotion() {
  const pathname = usePathname()

  useEffect(() => {
    const motion = gsap.matchMedia()
    gsap.registerPlugin(ScrollTrigger)

    motion.add('(prefers-reduced-motion: no-preference) and (pointer: fine)', () => {
      const lenis = new Lenis({ duration: 1.05, smoothWheel: true, syncTouch: false })
      lenis.on('scroll', ScrollTrigger.update)

      const tick = (time: number) => lenis.raf(time * 1000)
      gsap.ticker.add(tick)

      return () => {
        gsap.ticker.remove(tick)
        lenis.off('scroll', ScrollTrigger.update)
        lenis.destroy()
      }
    })

    return () => motion.revert()
  }, [])

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger)
    const motion = gsap.matchMedia()
    const frame = requestAnimationFrame(() => {
      motion.add('(prefers-reduced-motion: no-preference)', () => {
        const main = document.querySelector('main#main-content')
        if (!main) return

        gsap.fromTo(
          main,
          { opacity: 0.85, y: 7 },
          {
            opacity: 1,
            y: 0,
            duration: 0.35,
            ease: 'power2.out',
            clearProps: 'opacity,transform',
          },
        )

        // Only content groups below the fold reveal on scroll. Avoid animating
        // individual form fields, interactive controls or the sticky navigation.
        const groups = main.querySelectorAll<HTMLElement>('.role-grid, .feature-grid, .event-grid')
        groups.forEach((group) => {
          if (group.getBoundingClientRect().top < window.innerHeight - 24) return
          gsap.fromTo(
            group,
            { opacity: 0.55, y: 16 },
            {
              opacity: 1,
              y: 0,
              duration: 0.5,
              ease: 'power2.out',
              clearProps: 'opacity,transform',
              scrollTrigger: { trigger: group, start: 'top 92%', once: true },
            },
          )
        })
        ScrollTrigger.refresh()
      })
    })

    return () => {
      cancelAnimationFrame(frame)
      motion.revert()
    }
  }, [pathname])

  return null
}
