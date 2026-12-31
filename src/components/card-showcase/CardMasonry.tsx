import type { SiteLocale } from '../../lib/i18n'
import { getHomeDemoText, type HomeDemoText } from '../../data/home-demo-copy'
import { memo, useEffect, useRef, useState } from 'react'
import './card-showcase.css'
import ZoomImage from '../illustration/ZoomImage'
import type { DisplayImage } from '../../lib/site-images'

const portraitCards = [
  { src: '/images/cards/display/card-019.webp', alt: '角色卡展示图一' },
  { src: '/images/cards/display/card-002.webp', alt: '角色卡展示图二' },
  { src: '/images/cards/display/card-003.webp', alt: '角色卡展示图三' },
  { src: '/images/cards/display/card-020.webp', alt: '角色卡展示图四' },
  { src: '/images/cards/display/card-005.webp', alt: '角色卡展示图五' },
  { src: '/images/cards/display/card-006.webp', alt: '角色卡展示图六' },
  { src: '/images/cards/display/card-021.webp', alt: '角色卡展示图七' },
  { src: '/images/cards/display/card-022.webp', alt: '角色卡展示图八' },
  { src: '/images/cards/display/card-009.webp', alt: '角色卡展示图九' },
  { src: '/images/cards/display/card-010.webp', alt: '角色卡展示图十' },
  { src: '/images/cards/display/card-011.webp', alt: '角色卡展示图十一' },
  { src: '/images/cards/display/card-012.webp', alt: '角色卡展示图十二' },
  { src: '/images/cards/display/card-013.webp', alt: '角色卡展示图十三' },
  { src: '/images/cards/display/card-014.webp', alt: '角色卡展示图十四' },
  { src: '/images/cards/display/card-015.webp', alt: '角色卡展示图十五' },
  { src: '/images/cards/display/card-016.webp', alt: '角色卡展示图十六' },
  { src: '/images/cards/display/card-017.webp', alt: '角色卡展示图十七' },
  { src: '/images/cards/display/card-018.webp', alt: '角色卡展示图十八' },
]

const landscapeCards = [
  {
    src: '/images/cards_wide/card-wide-007.webp',
    alt: '宽幅角色场景插画一',
  },
  {
    src: '/images/cards_wide/card-wide-002.webp',
    alt: '书房窗边的少女',
  },
  {
    src: '/images/cards_wide/card-wide-003.webp',
    alt: '星空花田中的透明舞台插画',
  },
  {
    src: '/images/cards_wide/card-wide-008.webp',
    alt: '宽幅角色场景插画二',
  },
  {
    src: '/images/cards_wide/card-wide-005.webp',
    alt: '摩托车旁的旅行者',
  },
  {
    src: '/images/cards_wide/card-wide-006.webp',
    alt: '山野间的红白巫女',
  },
]

export const selectedCard = {
  src: '/images/nom/illustrations/nom-illustration-001.webp',
  alt: '窗边读书的诺姆',
}

const sniperReadyCard = {
  src: '/images/cards_wide/card-wide-009.webp',
  alt: '雪地狙击手待命',
}

const sniperAimCard = {
  src: '/images/cards_wide/card-wide-010.webp',
  alt: '雪地狙击手举枪瞄准',
}

const sniperCopy: Record<SiteLocale, { idleBadge: string; activeBadge: string; skill: string; line: string }> = {
  'zh-CN': {
    idleBadge: '02 FRAMES · 点击触发动作',
    activeBadge: 'AIMING · 点击复位',
    skill: '【直觉 · 检定通过】',
    line: '「风速偏左三度——别动。」',
  },
  en: {
    idleBadge: '02 FRAMES · CLICK TO TRIGGER',
    activeBadge: 'AIMING · CLICK TO RESET',
    skill: '[PERCEPTION · SUCCESS]',
    line: '"Wind three degrees left—hold still."',
  },
  ja: {
    idleBadge: '02 FRAMES · クリックで発動',
    activeBadge: 'AIMING · クリックで戻す',
    skill: '【直感 · 判定成功】',
    line: '「風は左へ三度——動くな。」',
  },
  ko: {
    idleBadge: '02 FRAMES · 클릭하여 전환',
    activeBadge: 'AIMING · 클릭하여 복귀',
    skill: '【직감 · 판정 성공】',
    line: '「풍속 왼쪽으로 3도—움직이지 마.」',
  },
}

export const cards = [...portraitCards, ...landscapeCards, sniperReadyCard, sniperAimCard, selectedCard]

interface GallerySlot {
  card: { src: string; alt: string }
  actionCard?: { src: string; alt: string }
  slot: string
  /** Parallax depth speed: negative = recedes (background), positive = floats forward (foreground), 0 = anchored */
  depth: number
  sizes?: string
  isSource?: boolean
  /** Transparent / irregular silhouette art: disables rectangular box-shadow in favor of contour drop-shadow */
  isCutout?: boolean
}

interface GalleryNote {
  kicker: string
  title: Record<SiteLocale, string>
  body: Record<SiteLocale, string>
  align: 'left' | 'right'
  depth: number
}

interface GalleryCluster {
  id: string
  variant: string
  /** Oversized spatial typographic layer behind the floating prints */
  mark: string
  markAlign: 'left' | 'right'
  /** Rhythmic non-overlapping editorial copy tucked in open whitespace */
  note?: GalleryNote
  items: GallerySlot[]
}

// Curated editorial clusters ("有整有散") with multi-plane Z-depth parallax
// and non-overlapping editorial text beats paced through open negative space.
const clusters: GalleryCluster[] = [
  {
    id: 'opening-dense',
    variant: 'dense-left',
    mark: '01 / CAST',
    markAlign: 'right',
    note: {
      kicker: '01 · ARCHIVE',
      align: 'right',
      depth: 0.035,
      title: {
        'zh-CN': '每一张卡，都是一份活的设定档案',
        en: 'Every card arrives as a living dossier',
        ja: '一枚のカードが、そのまま生きた設定資料に',
        ko: '모든 카드가 살아 있는 설정 아카이브로',
      },
      body: {
        'zh-CN': '兼容 PNG 角色卡与 SillyTavern 常见格式，立绘、性格与开场白直接落位，不用重新手工拆解。',
        en: 'Import PNG character cards and common SillyTavern formats with portraits, traits, and greetings intact.',
        ja: 'PNG キャラクターカードや SillyTavern 形式に対応。立ち絵・性格・導入文をそのまま受け継ぎます。',
        ko: 'PNG 캐릭터 카드와 SillyTavern 형식을 지원해 일러스트·성격·첫 대사를 그대로 불러옵니다.',
      },
    },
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
    note: {
      kicker: '02 · LOREBOOK',
      align: 'left',
      depth: -0.035,
      title: {
        'zh-CN': '世界书按需翻阅，不再硬塞上下文',
        en: 'Lore consulted on demand, never stuffed',
        ja: '世界書は必要な瞬間だけ AI が参照',
        ko: '필요할 때만 펼쳐 보는 세계관 아카이브',
      },
      body: {
        'zh-CN': '聊到某条旧街或过往事件时，AI 会主动检索相关条目，把宝贵的窗口留给眼前的剧情。',
        en: 'When a scene touches a street or memory, the AI looks up the right entry itself instead of bloating every turn.',
        ja: '物語が特定の街や過去に触れたとき、AI が自ら関連項目を検索。文脈を圧迫しません。',
        ko: '대화가 특정 장소나 과거에 닿으면 AI가 직접 항목을 찾아 읽어 맥락 낭비를 줄입니다.',
      },
    },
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
      { card: portraitCards[7], slot: 'a', depth: -0.07, sizes: '(max-width: 720px) 50vw, 24vw' },
      { card: portraitCards[8], slot: 'b', depth: 0.08, sizes: '(max-width: 720px) 50vw, 24vw' },
      { card: landscapeCards[3], slot: 'f', depth: -0.05, sizes: '(max-width: 720px) 100vw, 46vw' },
      { card: portraitCards[10], slot: 'e', depth: 0.05, sizes: '(max-width: 720px) 50vw, 22vw' },
      { card: portraitCards[9], slot: 'd', depth: 0.1, sizes: '(max-width: 720px) 50vw, 22vw' },
    ],
  },
  {
    id: 'cutout-spotlight',
    variant: 'cutout-solo',
    mark: '04 / PRESENCE',
    markAlign: 'left',
    note: {
      kicker: '03 · FULL PRESENCE',
      align: 'right',
      depth: 0.035,
      title: {
        'zh-CN': '不止一张头像，而是一整幅舞台',
        en: 'More than an avatar, a whole living stage',
        ja: 'アイコン一枚ではなく、街ごと広がる舞台',
        ko: '프로필 한 장이 아닌, 살아 숨 쉬는 무대 전체',
      },
      body: {
        'zh-CN': '立绘、衣着细节与整座城镇的氛围直接融进画面。把角色放进工作台后，场景与状态也会跟着剧情一起流动。',
        en: 'Full-body artwork and town atmosphere blend directly into the canvas—once on stage, scene and state evolve alongside the story.',
        ja: '立ち絵と街の空気感がそのまま一枚の舞台に溶け込みます。スタジオに入れば、背景や状態も物語とともに動きます。',
        ko: '전신 일러스트와 도시의 분위기가 그대로 무대에 녹아들며, 이야기와 함께 장면과 상태가 살아 움직입니다.',
      },
    },
    items: [
      { card: landscapeCards[2], slot: 'hero', depth: -0.03, sizes: '(max-width: 720px) 100vw, 58vw', isCutout: true },
    ],
  },
  {
    id: 'air-scatter-2',
    variant: 'scatter-left',
    mark: '05 / VOICE',
    markAlign: 'left',
    note: {
      kicker: '04 · CONTINUITY',
      align: 'right',
      depth: 0.035,
      title: {
        'zh-CN': '写到几百轮，人物口吻依然稳得住',
        en: 'Hundreds of turns in, the voice still holds',
        ja: '何百ターン先でも、キャラクターの声はぶれない',
        ko: '수백 턴이 지나도 흔들리지 않는 인물 톤',
      },
      body: {
        'zh-CN': '关系、情绪与状态变更由原生工具单独落盘，长线推进不会在对话里慢慢稀释掉。',
        en: 'Relationships, moods, and state shifts persist cleanly via native tools rather than fading inside chat logs.',
        ja: '関係性や状態変化を専用ツールで独立記録するため、長編でも設定が薄れにくい構造です。',
        ko: '관계와 상태 변화를 네이티브 도구로 따로 기록해 장편 서사에서도 설정이 흐려지지 않습니다.',
      },
    },
    items: [
      { card: portraitCards[11], slot: 'a', depth: 0.09, sizes: '(max-width: 720px) 50vw, 24vw' },
      { card: portraitCards[12], slot: 'b', depth: -0.07, sizes: '(max-width: 720px) 50vw, 18vw' },
      { card: sniperReadyCard, actionCard: sniperAimCard, slot: 'c', depth: 0.05, sizes: '(max-width: 720px) 100vw, 40vw' },
      { card: portraitCards[13], slot: 'd', depth: 0.12, sizes: '(max-width: 720px) 50vw, 20vw' },
      { card: portraitCards[14], slot: 'e', depth: -0.05, sizes: '(max-width: 720px) 50vw, 22vw' },
    ],
  },
  {
    id: 'closing-nom',
    variant: 'exit-focus',
    mark: '06 / ENTER',
    markAlign: 'right',
    note: {
      kicker: '05 · ENTER STAGE',
      align: 'left',
      depth: -0.03,
      title: {
        'zh-CN': '挑一位角色，走进下面的舞台',
        en: 'Pick a character and step onto the stage',
        ja: 'ひとり選んで、このまま舞台へ',
        ko: '캐릭터를 골라 아래 무대로 들어가 보세요',
      },
      body: {
        'zh-CN': '继续向下滚动，窗边读书的诺姆会直接从画廊落进工作台，进入一场真实对话。',
        en: 'Scroll down as Nom leaves the gallery and lands straight inside a live interactive scene.',
        ja: 'スクロールを続けると、窓辺のノムがそのままライブの対話ステージへ移動します。',
        ko: '계속 스크롤하면 창가의 놈이 갤러리에서 바로 실제 대화 무대로 이어집니다.',
      },
    },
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
  const [sniperArmed, setSniperArmed] = useState(false)
  const actionText = sniperCopy[locale] ?? sniperCopy['zh-CN']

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
      const amp = isNarrow ? 0.36 : 1
      const limit = isNarrow ? 18 : 72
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
          {cluster.items.map(({ card, actionCard, slot, depth, sizes, isSource, isCutout }) => {
            const img = images[card.src]
            if (!img) return null
            const actionImg = actionCard ? images[actionCard.src] : undefined
            const plane = depth >= 0.06 ? 'front' : depth <= -0.05 ? 'back' : 'mid'
            if (actionCard && actionImg) {
              return (
                <div
                  key={card.src}
                  className={`card-masonry__item card-slot--${slot} card-plane--${plane} card-masonry__item--action`}
                  data-card-depth={depth}
                >
                  <button
                    type="button"
                    className="card-action-stage"
                    data-armed={sniperArmed ? 'true' : 'false'}
                    aria-pressed={sniperArmed}
                    onClick={() => setSniperArmed((prev) => !prev)}
                  >
                    <span className="card-action-stage__frame">
                      <img
                        className="card-action-stage__img card-action-stage__img--base"
                        src={img.src}
                        srcSet={img.srcSet}
                        sizes={sizes ?? '(max-width: 720px) 100vw, 40vw'}
                        width={img.width}
                        height={img.height}
                        alt={card.alt}
                        loading="lazy"
                        decoding="async"
                      />
                      <img
                        className="card-action-stage__img card-action-stage__img--active"
                        src={actionImg.src}
                        srcSet={actionImg.srcSet}
                        sizes={sizes ?? '(max-width: 720px) 100vw, 40vw'}
                        width={actionImg.width}
                        height={actionImg.height}
                        alt={actionCard.alt}
                        loading="lazy"
                        decoding="async"
                      />
                    </span>
                    <span className="card-action-stage__meta" aria-live="polite">
                      <span className="card-action-stage__index">
                        {sniperArmed ? '02 / 02' : '01 / 02'}
                      </span>
                      <span className="card-action-stage__line">
                        {sniperArmed ? actionText.line : actionText.idleBadge}
                      </span>
                    </span>
                  </button>
                </div>
              )
            }
            return (
              <div
                key={card.src}
                className={`card-masonry__item card-slot--${slot} card-plane--${plane}`}
                data-card-depth={depth}
                data-cutout={isCutout || undefined}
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
          {cluster.note && (
            <aside
              className={`card-cluster__note card-cluster__note--${cluster.note.align}`}
              data-card-depth={cluster.note.depth}
            >
              <span className="card-cluster__note-kicker">{cluster.note.kicker}</span>
              <h3 className="card-cluster__note-title">{cluster.note.title[locale]}</h3>
              <p className="card-cluster__note-body">{cluster.note.body[locale]}</p>
            </aside>
          )}
        </div>
      ))}
    </div>
  )
}

export default memo(CardMasonry)
