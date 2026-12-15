import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'motion/react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { SiteLocale } from '../../lib/i18n'
import type { DisplayImage } from '../../lib/site-images'
import type { NomExpression } from '../nom-guide/NomGuide'
import StoryWorkspace from '../story-workspace/StoryWorkspace'
import PromptComposition from '../prompt-composition/PromptComposition'
import './studio-stage-journey.css'

const stageCopy: Record<SiteLocale, {
  regionLabel: string
  navLabel: string
  scene1Num: string
  scene1Label: string
  scene2Num: string
  scene2Label: string
  prevLabel: string
  nextLabel: string
}> = {
  'zh-CN': {
    regionLabel: 'Loom Studio 核心工作台横移展厅',
    navLabel: '切换展示模块',
    scene1Num: '01',
    scene1Label: '幕后 Agent 工作区',
    scene2Num: '02',
    scene2Label: '提示词装配与 Trace',
    prevLabel: '切换到上一屏：幕后 Agent 工作区',
    nextLabel: '切换到下一屏：提示词装配与 Trace',
  },
  en: {
    regionLabel: 'Loom Studio Core Workbench Showcase',
    navLabel: 'Switch showcase panel',
    scene1Num: '01',
    scene1Label: 'Off-Stage Agent Workspace',
    scene2Num: '02',
    scene2Label: 'Prompt Assembly & Trace',
    prevLabel: 'Previous: Off-Stage Agent Workspace',
    nextLabel: 'Next: Prompt Assembly & Trace',
  },
  ja: {
    regionLabel: 'Loom Studio コアワークベンチ展示',
    navLabel: '展示パネル切り替え',
    scene1Num: '01',
    scene1Label: '裏方 Agent ワークスペース',
    scene2Num: '02',
    scene2Label: 'プロンプト構築と Trace',
    prevLabel: '前へ：裏方 Agent ワークスペース',
    nextLabel: '次へ：プロンプト構築と Trace',
  },
  ko: {
    regionLabel: 'Loom Studio 핵심 워크벤치 쇼케이스',
    navLabel: '쇼케이스 패널 전환',
    scene1Num: '01',
    scene1Label: '무대 뒤 Agent 워크스페이스',
    scene2Num: '02',
    scene2Label: '프롬프트 조립과 Trace',
    prevLabel: '이전: 무대 뒤 Agent 워크스페이스',
    nextLabel: '다음: 프롬프트 조립과 Trace',
  },
}

interface Props {
  expressions: Record<NomExpression, DisplayImage>
  portrait: string
  locale?: SiteLocale
}

export default function StudioStageJourney({ expressions, portrait, locale = 'zh-CN' }: Props) {
  const copy = stageCopy[locale]
  const rootRef = useRef<HTMLElement>(null)
  const wheelLockRef = useRef(0)
  const touchStartRef = useRef<{ x: number; y: number } | null>(null)
  const reduced = useReducedMotion()
  const [inView, setInView] = useState(false)
  const [activeIndex, setActiveIndex] = useState<0 | 1>(0)

  useEffect(() => {
    const node = rootRef.current
    if (!node) return
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.15 },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  const handleWheel = (event: React.WheelEvent<HTMLDivElement>) => {
    // Only respond to intentional horizontal trackpad/wheel gestures; never hijack vertical scrolling.
    if (Math.abs(event.deltaX) <= Math.abs(event.deltaY) * 1.25 || Math.abs(event.deltaX) < 18) return
    const now = Date.now()
    if (now - wheelLockRef.current < 420) return
    wheelLockRef.current = now
    if (event.deltaX > 0) setActiveIndex(1)
    else setActiveIndex(0)
  }

  const handleTouchStart = (event: React.TouchEvent<HTMLDivElement>) => {
    const touch = event.touches[0]
    touchStartRef.current = { x: touch.clientX, y: touch.clientY }
  }

  const handleTouchEnd = (event: React.TouchEvent<HTMLDivElement>) => {
    const start = touchStartRef.current
    touchStartRef.current = null
    if (!start) return
    const touch = event.changedTouches[0]
    const dx = touch.clientX - start.x
    const dy = touch.clientY - start.y
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      setActiveIndex(dx < 0 ? 1 : 0)
    }
  }

  return (
    <section
      ref={rootRef}
      className="studio-stage"
      data-reduced={reduced ? 'true' : undefined}
      aria-label={copy.regionLabel}
    >
      <div className="studio-stage__bar">
        <nav className="studio-stage__tabs" aria-label={copy.navLabel}>
          <button
            type="button"
            className="studio-stage__tab"
            aria-pressed={activeIndex === 0}
            onClick={() => setActiveIndex(0)}
          >
            <span className="studio-stage__num">{copy.scene1Num}</span>
            <span>{copy.scene1Label}</span>
          </button>

          <button
            type="button"
            className="studio-stage__tab"
            aria-pressed={activeIndex === 1}
            onClick={() => setActiveIndex(1)}
          >
            <span className="studio-stage__num">{copy.scene2Num}</span>
            <span>{copy.scene2Label}</span>
          </button>
        </nav>

        <div className="studio-stage__arrows">
          <button
            type="button"
            className="studio-stage__arrow"
            aria-label={copy.prevLabel}
            disabled={activeIndex === 0}
            onClick={() => setActiveIndex(0)}
          >
            <ChevronLeft size={16} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="studio-stage__arrow"
            aria-label={copy.nextLabel}
            disabled={activeIndex === 1}
            onClick={() => setActiveIndex(1)}
          >
            <ChevronRight size={16} aria-hidden="true" />
          </button>
        </div>
      </div>

      <div
        className="studio-stage__viewport"
        onWheel={handleWheel}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <div className="studio-stage__rail" data-index={activeIndex}>
          <div className="studio-stage__panel" aria-hidden={activeIndex !== 0}>
            <StoryWorkspace
              locale={locale}
              expressions={expressions}
              embedded
              active={inView && activeIndex === 0}
            />
          </div>

          <div className="studio-stage__panel" aria-hidden={activeIndex !== 1}>
            <PromptComposition
              locale={locale}
              portrait={portrait}
              embedded
              active={inView && activeIndex === 1}
            />
          </div>
        </div>
      </div>
    </section>
  )
}
