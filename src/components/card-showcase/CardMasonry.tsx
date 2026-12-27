import type { SiteLocale } from '../../lib/i18n'
import { getHomeDemoText, type HomeDemoText } from '../../data/home-demo-copy'
import { memo, useEffect, useRef } from 'react'
import './card-showcase.css'
import ZoomImage from '../illustration/ZoomImage'
import type { DisplayImage } from '../../lib/site-images'

const portraitCards = [
  { src: '/images/cards/display/card-001.png', alt: '角色卡展示图一' },
  { src: '/images/cards/display/card-002.png', alt: '角色卡展示图二' },
  { src: '/images/cards/display/card-003.png', alt: '角色卡展示图三' },
  { src: '/images/cards/display/card-004.png', alt: '角色卡展示图四' },
  { src: '/images/cards/display/card-005.png', alt: '角色卡展示图五' },
  { src: '/images/cards/display/card-006.png', alt: '角色卡展示图六' },
  { src: '/images/cards/display/card-007.png', alt: '角色卡展示图七' },
  { src: '/images/cards/display/card-008.png', alt: '角色卡展示图八' },
  { src: '/images/cards/display/card-009.png', alt: '角色卡展示图九' },
  { src: '/images/cards/display/card-010.png', alt: '角色卡展示图十' },
  { src: '/images/cards/display/card-011.png', alt: '角色卡展示图十一' },
  { src: '/images/cards/display/card-012.png', alt: '角色卡展示图十二' },
  { src: '/images/cards/display/card-013.png', alt: '角色卡展示图十三' },
  { src: '/images/cards/display/card-014.png', alt: '角色卡展示图十四' },
  { src: '/images/cards/display/card-015.png', alt: '角色卡展示图十五' },
  { src: '/images/cards/display/card-016.png', alt: '角色卡展示图十六' },
  { src: '/images/cards/display/card-017.png', alt: '角色卡展示图十七' },
  { src: '/images/cards/display/card-018.png', alt: '角色卡展示图十八' },
]

const landscapeCards = [
  {
    src: '/images/cards_wide/1.45__minaba_hideo____0.6__ogipote____0.75__casino_casinoep____0.7__houkis_s-2615832345_4.png',
    alt: '向日葵花田中的女孩',
  },
  {
    src: '/images/cards_wide/1.45__minaba_hideo____0.6__ogipote____0.75__casino_casinoep____0.7__houkis_s-4268011405.png',
    alt: '书房窗边的少女',
  },
  {
    src: '/images/cards_wide/image (1).png',
    alt: '城堡前的金发骑士',
  },
  {
    src: '/images/cards_wide/image (2).png',
    alt: '海边的白发精灵',
  },
  {
    src: '/images/cards_wide/image (3).png',
    alt: '摩托车旁的旅行者',
  },
  {
    src: '/images/cards_wide/image.png',
    alt: '山野间的红白巫女',
  },
]

export const selectedCard = {
  src: '/images/nom/illustrations/nom-illustration-001.png',
  alt: '窗边读书的诺姆',
}

export const cards = [...portraitCards, ...landscapeCards, selectedCard]

interface GallerySlot {
  card: { src: string; alt: string }
  slot: string
  /** Parallax depth speed: negative = recedes (background), positive = floats forward (foreground), 0 = anchored */
  depth: number
  sizes?: string
  isSource?: boolean
}

interface GalleryCluster {
  id: string
  variant: string
  /** Oversized spatial typographic layer behind the floating prints */
  mark: string
  markAlign: 'left' | 'right'
  items: GallerySlot[]
}

// Curated editorial clusters ("有整有散") with multi-plane front/back Z-depth parallax.
const clusters: GalleryCluster[] = [
  {
    id: 'opening-dense',
    variant: 'dense-left',
    mark: '01 / CAST',
    markAlign: 'right',
    items: [
      { card: portraitCards[0], slot: 'a', depth: -0.05, sizes: '(max-width: 720px) 50vw, 30vw' },
      { card: landscapeCards[0], slot: 'b', depth: 0.09, sizes: '(max-width: 720px) 100vw, 42vw' },
      { card: portraitCards[1], slot: 'c', depth: -0.02, sizes: '(max-width: 720px) 50vw, 20vw' },
      { card: portraitCards[2], slot: 'd', depth: 0.06, sizes: '(max-width: 720px) 50vw, 20vw' },
      { card: portraitCards[3], slot: 'e', depth: -0.08, sizes: '(max-width: 720px) 50vw, 24vw' },
    ],
  },
  {
    id: 'air-scatter-1',
    variant: 'scatter-right',
    mark: '02 / WORLD',
    markAlign: 'left',
    items: [
      { card: portraitCards[4], slot: 'a', depth: 0.11, sizes: '(max-width: 720px) 50vw, 22vw' },
      { card: landscapeCards[1], slot: 'b', depth: -0.06, sizes: '(max-width: 720px) 100vw, 44vw' },
      { card: portraitCards[5], slot: 'c', depth: 0.05, sizes: '(max-width: 720px) 50vw, 18vw' },
      { card: portraitCards[6], slot: 'd', depth: 0.12, sizes: '(max-width: 720px) 50vw, 24vw' },
    ],
  },
  {
    id: 'mid-strip',
    variant: 'editorial-band',
    mark: '03 / SCENE',
    markAlign: 'right',
    items: [
      { card: portraitCards[7], slot: 'a', depth: -0.07, sizes: '(max-width: 720px) 50vw, 20vw' },
      { card: portraitCards[8], slot: 'b', depth: 0.08, sizes: '(max-width: 720px) 50vw, 20vw' },
      { card: landscapeCards[2], slot: 'c', depth: -0.04, sizes: '(max-width: 720px) 100vw, 38vw' },
      { card: portraitCards[9], slot: 'd', depth: 0.1, sizes: '(max-width: 720px) 50vw, 22vw' },
      { card: portraitCards[10], slot: 'e', depth: 0.04, sizes: '(max-width: 720px) 50vw, 18vw' },
      { card: landscapeCards[3], slot: 'f', depth: -0.06, sizes: '(max-width: 720px) 100vw, 36vw' },
    ],
  },
  {
    id: 'air-scatter-2',
    variant: 'scatter-left',
    mark: '04 / VOICE',
    markAlign: 'left',
    items: [
      { card: portraitCards[11], slot: 'a', depth: 0.09, sizes: '(max-width: 720px) 50vw, 24vw' },
      { card: portraitCards[12], slot: 'b', depth: -0.07, sizes: '(max-width: 720px) 50vw, 18vw' },
      { card: landscapeCards[4], slot: 'c', depth: 0.05, sizes: '(max-width: 720px) 100vw, 40vw' },
      { card: portraitCards[13], slot: 'd', depth: 0.12, sizes: '(max-width: 720px) 50vw, 20vw' },
      { card: portraitCards[14], slot: 'e', depth: -0.05, sizes: '(max-width: 720px) 50vw, 22vw' },
    ],
  },
  {
    id: 'closing-nom',
    variant: 'exit-focus',
    mark: '05 / ENTER',
    markAlign: 'right',
    items: [
      { card: portraitCards[15], slot: 'a', depth: -0.06, sizes: '(max-width: 720px) 50vw, 19vw' },
      { card: landscapeCards[5], slot: 'b', depth: 0.08, sizes: '(max-width: 720px) 100vw, 34vw' },
      { card: portraitCards[16], slot: 'c', depth: -0.08, sizes: '(max-width: 720px) 50vw, 19vw' },
      { card: portraitCards[17], slot: 'd', depth: 0.09, sizes: '(max-width: 720px) 50vw, 21vw' },
      // Keep Nom anchored at depth 0 so its WAAPI morph flight into the game stage stays pixel-exact
      { card: selectedCard, slot: 'nom', depth: 0, sizes: '(max-width: 720px) 60vw, 26vw', isSource: true },
    ],
  },
]

function CardMasonry({
  images,
  locale = 'zh-CN',
  traveling = false,
}: {
  images: Record<string, DisplayImage>
  locale?: SiteLocale
  traveling?: boolean
}) {
  const text = getHomeDemoText(locale)
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const layers = Array.from(root.querySelectorAll<HTMLElement>('[data-card-depth]'))
    let raf = 0
    let visible = true

    const update = () => {
      raf = 0
      if (reduceMotion.matches) {
        for (const el of layers) el.style.setProperty('--card-parallax-y', '0px')
        return
      }
      if (!visible) return
      const vh = window.innerHeight
      const isNarrow = window.innerWidth <= 900
      const amp = isNarrow ? 0.42 : 1
      const limit = isNarrow ? 26 : 72
      const writes: Array<[HTMLElement, string]> = []
      // Read phase
      for (const el of layers) {
        const speed = Number(el.dataset.cardDepth ?? 0)
        if (!speed) continue
        const rect = el.getBoundingClientRect()
        if (rect.bottom < -280 || rect.top > vh + 280) continue
        const delta = rect.top + rect.height / 2 - vh / 2
        const clamped = Math.max(-limit, Math.min(limit, delta * speed * amp))
        writes.push([el, `${clamped.toFixed(1)}px`])
      }
      // Write phase
      for (const [el, val] of writes) {
        el.style.setProperty('--card-parallax-y', val)
      }
    }

    const request = () => {
      if (!raf && visible) raf = window.requestAnimationFrame(update)
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting
        if (visible) request()
      },
      { rootMargin: '320px 0px' },
    )
    io.observe(root)

    window.addEventListener('scroll', request, { passive: true })
    window.addEventListener('resize', request)
    update()

    return () => {
      io.disconnect()
      window.removeEventListener('scroll', request)
      window.removeEventListener('resize', request)
      if (raf) window.cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <div ref={rootRef} className="card-masonry" aria-label={text('角色画廊')}>
      {clusters.map((cluster) => (
        <div
          key={cluster.id}
          className={`card-cluster card-cluster--${cluster.variant}`}
        >
          <span
            className={`card-cluster__backdrop card-cluster__backdrop--${cluster.markAlign}`}
            data-card-depth="-0.14"
            aria-hidden="true"
          >
            {cluster.mark}
          </span>
          {cluster.items.map(({ card, slot, depth, sizes, isSource }) => {
            const img = images[card.src]
            if (!img) return null
            const plane = depth >= 0.06 ? 'front' : depth <= -0.05 ? 'back' : 'mid'
            return (
              <div
                key={card.src}
                className={`card-masonry__item card-slot--${slot} card-plane--${plane}`}
                data-card-depth={depth}
                data-journey-source={isSource || undefined}
                data-traveling={isSource && traveling ? 'true' : undefined}
              >
                <ZoomImage
                  locale={locale}
                  image={img}
                  sizes={sizes ?? '(max-width: 720px) 50vw, 24vw'}
                  alt={text(card.alt as HomeDemoText)}
                  className="card-masonry__card"
                />
              </div>
            )
          })}
        </div>
      ))}
    </div>
  )
}

export default memo(CardMasonry)
