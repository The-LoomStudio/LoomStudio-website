import type { SiteLocale } from '../../lib/i18n'
import { useEffect, useRef, type ReactNode } from 'react'
import { ArrowDown, ArrowUpRight } from 'lucide-react'
import { animate, type AnimationPlaybackControls } from 'motion'
import { useReducedMotion } from 'motion/react'
import './banner-artwork.css'

/** 首屏与预览共用的轻微呼吸；分层插画继续由自身处理视差。 */
export function BannerArtwork({ children, breathe, playing }: { children: ReactNode; breathe: boolean; playing: boolean }) {
  const root = useRef<HTMLDivElement>(null)
  const animation = useRef<AnimationPlaybackControls | null>(null)
  const reducedMotion = useReducedMotion()

  useEffect(() => {
    if (!breathe || reducedMotion) return
    const element = root.current!
    const controls = animate(element, { scale: [1, 1.025] }, {
      duration: 9, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut',
    })
    controls.pause()
    animation.current = controls
    return () => {
      controls.stop()
      animation.current = null
      element.style.removeProperty('transform')
    }
  }, [breathe, reducedMotion])

  useEffect(() => {
    if (playing) animation.current?.play()
    else animation.current?.pause()
  }, [playing, breathe, reducedMotion])

  return <div ref={root} className="banner-artwork">{children}</div>
}

const introCopy: Record<SiteLocale, {
  eyebrow: string
  titleLines: [string, string]
  lead: string
  primaryCta: string
  secondaryCta: string
  pillars: string[]
}> = {
  'zh-CN': {
    eyebrow: '本地优先 · Agent 驱动的互动叙事工作台',
    titleLines: ['故事往前走', '世界自己跟着长'],
    lead: '不只是把对话发给模型。在 Loom Studio 里，AI 会主动翻查世界书、用原生工具读写世界状态、在幕后替你维护伏笔与记忆；你只管沉浸在正文里。',
    primaryCta: '下载与启动',
    secondaryCta: '30 秒看懂有何不同',
    pillars: ['兼容 ST 角色卡与记录', '原生 Agent 记伏笔', '每轮 Trace 可查', '完全本地运行'],
  },
  en: {
    eyebrow: 'Local-first · Agent-driven interactive narrative workbench',
    titleLines: ['Move the story forward', 'The world grows with it'],
    lead: 'More than forwarding chat logs to a model. In Loom Studio, the AI actively searches lorebooks, updates world state through native tools, and tracks foreshadowing off-stage so your prose stays clean.',
    primaryCta: 'Download & Start',
    secondaryCta: 'See what makes it different',
    pillars: ['ST cards & chat logs compatible', 'Native Agent plot tracking', 'Inspectable turn Trace', 'Local-first'],
  },
  ja: {
    eyebrow: 'ローカル優先 · Agent 駆動のインタラクティブ物語スタジオ',
    titleLines: ['物語が進むたび', '世界も一緒に育つ'],
    lead: 'ただ会話をモデルに送るだけではありません。Loom Studio では AI が自ら世界設定を検索し、ネイティブツールで状態や伏線を裏方で更新。あなたは本文に没頭できます。',
    primaryCta: 'ダウンロードと起動',
    secondaryCta: '違いを30秒で見る',
    pillars: ['ST カード・履歴に対応', 'Agent が伏線を管理', '毎ターン Trace で確認', '完全ローカル動作'],
  },
  ko: {
    eyebrow: '로컬 우선 · Agent 기반 인터랙티브 서사 작업대',
    titleLines: ['이야기가 나아가면', '세계도 함께 자란다'],
    lead: '대화를 모델에 넘기는 데서 끝나지 않습니다. Loom Studio에서는 AI가 직접 세계관을 검색하고 네이티브 도구로 상태와 복선을 무대 뒤에서 관리해 본문에만 몰입할 수 있습니다.',
    primaryCta: '다운로드 및 시작',
    secondaryCta: '30초 만에 차이점 보기',
    pillars: ['ST 카드·대화 기록 호환', '네이티브 Agent 복선 관리', '매 턴 Trace 확인', '완전 로컬 실행'],
  },
}

export function BannerIntro({ locale = 'zh-CN', downloadHref = '/download' }: { locale?: SiteLocale; downloadHref?: string }) {
  const copy = introCopy[locale]
  return <div className="banner-intro">
    <div className="banner-wordmark" aria-hidden="true"><span>LOOM</span><span>STUDIO</span></div>
    <div className="banner-copy">
      <p className="eyebrow">{copy.eyebrow}</p>
      <h1><span>{copy.titleLines[0]}</span><span>{copy.titleLines[1]}</span></h1>
      <p className="banner-copy__lead">{copy.lead}</p>
      <div className="banner-actions">
        <a className="banner-cta banner-cta--primary" href={downloadHref}>
          {copy.primaryCta} <ArrowUpRight size={17} aria-hidden="true" />
        </a>
        <a className="banner-cta banner-cta--secondary" href="#why-loom">
          {copy.secondaryCta} <ArrowDown size={16} aria-hidden="true" />
        </a>
      </div>
      <p className="banner-pillars" aria-label={copy.eyebrow}>
        {copy.pillars.join(' · ')}
      </p>
    </div>
  </div>
}
