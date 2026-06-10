import { useEffect, RefObject } from 'react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

export function useScrollTriggerRefresh(sectionRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const section = sectionRef.current
    if (!section) return

    document.fonts.ready.then(() => {
      ScrollTrigger.refresh()
    })

    const ro = new ResizeObserver(() => {
      ScrollTrigger.refresh()
    })
    ro.observe(section)

    return () => {
      ro.disconnect()
    }
  }, [sectionRef])
}

export function killScrollTriggersFor(el: HTMLElement) {
  ScrollTrigger.getAll().forEach((st) => {
    if (st.trigger === el) st.kill()
  })
}

/**
 * Complements ScrollTrigger for deep-linking / scroll-restoration: when a page
 * loads already scrolled (so some sections are in the viewport at mount),
 * ScrollTrigger's `start: 'top 95%'` may never fire and the elements stay at
 * opacity 0. This observes the given targets with `threshold: 0` and, for any
 * that are already visible at mount, immediately reveals them via `reveal`.
 * Returns a disposer to disconnect the observer.
 */
export function revealInViewportOnMount(
  targets: HTMLElement[],
  reveal: (el: HTMLElement) => void
): () => void {
  if (typeof IntersectionObserver === 'undefined' || targets.length === 0) {
    return () => {}
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          reveal(entry.target as HTMLElement)
          obs.unobserve(entry.target)
        }
      })
    },
    { threshold: 0 }
  )

  targets.forEach((el) => observer.observe(el))

  return () => observer.disconnect()
}
