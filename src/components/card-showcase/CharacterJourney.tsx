import type { SiteLocale } from '../../lib/i18n'
import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'motion/react'
import type { DisplayImage } from '../../lib/site-images'
import CardMasonry, { selectedCard } from './CardMasonry'
import DiscoStage from './DiscoStage'
import './character-journey.css'

export default function CharacterJourney({ images, locale = 'zh-CN' }: { images: Record<string, DisplayImage>; locale?: SiteLocale }) {
  const root = useRef<HTMLDivElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const traveller = useRef<HTMLImageElement>(null)
  const animRef = useRef<Animation | null>(null)

  const [entered, setEntered] = useState(false)
  const [flying, setFlying] = useState(false)
  const [landed, setLanded] = useState(false)
  const reducedMotion = useReducedMotion()
  const avatar = images[selectedCard.src]

  const simpleMode = Boolean(reducedMotion)

  // Threshold + hysteresis trigger: smooth deterministic transition instead of choppy scroll-scrubbing
  useEffect(() => {
    if (simpleMode) {
      setEntered(true)
      setFlying(false)
      setLanded(true)
      return
    }

    let frame = 0
    const check = () => {
      frame = 0
      const el = track.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const vh = window.innerHeight
      // Trigger entrance once the track nears the top; only reset if scrolled cleanly back up
      setEntered((prev) => {
        if (!prev && rect.top <= vh * 0.14) return true
        if (prev && rect.top > vh * 0.42) return false
        return prev
      })
    }

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(check)
    }

    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    check()
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
  }, [simpleMode])

  // Run a crisp, one-shot 680ms WAAPI flight from the gallery card straight onto [data-journey-avatar]
  useEffect(() => {
    if (simpleMode) return
    animRef.current?.cancel()
    animRef.current = null

    if (!entered) {
      setFlying(false)
      setLanded(false)
      return
    }

    const element = root.current
    const sticky = stage.current
    const flyer = traveller.current
    const source = element?.querySelector('[data-journey-source] .zoom-image__trigger')
    const target = element?.querySelector('[data-journey-avatar]')

    if (!sticky || !flyer || !source || !target) {
      setFlying(false)
      setLanded(true)
      return
    }

    const from = source.getBoundingClientRect()
    const to = target.getBoundingClientRect()
    const origin = sticky.getBoundingClientRect()

    // If source is already scrolled far off-screen, snap cleanly without awkward jump
    if (from.bottom < -120 || from.top > window.innerHeight + 120) {
      setFlying(false)
      setLanded(true)
      return
    }

    setFlying(true)
    setLanded(false)

    const anim = flyer.animate(
      [
        {
          left: `${from.left - origin.left}px`,
          top: `${from.top - origin.top}px`,
          width: `${from.width}px`,
          height: `${from.height}px`,
          opacity: 1,
        },
        {
          left: `${to.left - origin.left}px`,
          top: `${to.top - origin.top}px`,
          width: `${to.width}px`,
          height: `${to.height}px`,
          opacity: 1,
        },
      ],
      {
        duration: 680,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
        fill: 'forwards',
      }
    )

    animRef.current = anim
    anim.onfinish = () => {
      setFlying(false)
      setLanded(true)
    }

    return () => {
      anim.cancel()
    }
  }, [entered, simpleMode])

  const effectiveLanded = simpleMode || landed

  return (
    <div ref={root} className="character-journey" data-reduced={simpleMode || undefined} data-entered={entered ? 'true' : 'false'}>
      <div
        className="character-journey__gallery"
        inert={!simpleMode && entered}
        aria-hidden={!simpleMode && entered}
      >
        <CardMasonry locale={locale} images={images} traveling={!simpleMode && (flying || landed)} />
      </div>

      <div ref={track} className="character-journey__track">
        <div ref={stage} className="character-journey__stage">
          <div
            className="character-journey__scene"
            aria-hidden={!effectiveLanded}
            inert={!effectiveLanded}
            data-entered={entered ? 'true' : 'false'}
            data-landed={effectiveLanded ? 'true' : 'false'}
          >
            <DiscoStage locale={locale} avatar={avatar} landed={effectiveLanded} reducedMotion={Boolean(reducedMotion)} />
          </div>

          <img
            ref={traveller}
            className="character-journey__traveller"
            src={avatar.src}
            alt=""
            aria-hidden="true"
            style={{ visibility: !simpleMode && flying ? 'visible' : 'hidden' }}
          />
        </div>
      </div>
    </div>
  )
}
