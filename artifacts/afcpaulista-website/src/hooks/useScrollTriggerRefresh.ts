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
