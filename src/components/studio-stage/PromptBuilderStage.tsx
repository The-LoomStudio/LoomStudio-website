import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'motion/react'
import type { SiteLocale } from '../../lib/i18n'
import { brailleCells, type BrailleCell } from '../../lib/braille-cells'

const clamp = (n: number) => Math.max(0, Math.min(1, n))
const ramp = (p: number, a: number, b: number) => clamp((p - a) / (b - a))

type HighlightTone = 'lore' | 'trigger' | 'thought' | 'reply'

interface TextSegment {
  text: string
  hl?: HighlightTone
}

interface PromptStep {
  num: string
  tag: string
  tone: HighlightTone
  segments: TextSegment[]
}

const copyByLocale: Record<SiteLocale, {
  promptLabel: string
  userBefore: string
  userKeyword: string
  userAfter: string
  steps: PromptStep[]
  replySegments: TextSegment[]
  traceChips: string[]
  portraitAlt: string
  pause: string
  play: string
  replay: string
}> = {
  'zh-CN': {
    promptLabel: '用户输入',
    userBefore: '你在她身旁坐下，「正在读什么',
    userKeyword: '书',
    userAfter: '？」',
    steps: [
      {
        num: '01',
        tag: '常驻设定',
        tone: 'lore',
        segments: [
          { text: '读入 ' },
          { text: '诺姆 · 旧城档案员', hl: 'lore' },
          { text: '，雨停后习惯在窗边翻阅 ' },
          { text: '旧城水文志', hl: 'lore' },
          { text: '。' },
        ],
      },
      {
        num: '02',
        tag: '关键词唤醒',
        tone: 'trigger',
        segments: [
          { text: '命中「书」→ 唤醒 ' },
          { text: '窗边阅读', hl: 'trigger' },
          { text: '：水文志第 42 页夹着 ' },
          { text: '未寄出的钟楼来信', hl: 'trigger' },
          { text: '。' },
        ],
      },
      {
        num: '03',
        tag: 'Agent 思绪',
        tone: 'thought',
        segments: [
          { text: '决定 ' },
          { text: '先不拆穿来信', hl: 'thought' },
          { text: '，只把书脊往你这边转半寸，顺着你的提问留个引子。' },
        ],
      },
    ],
    replySegments: [
      { text: '「一本' },
      { text: '旧城水文志', hl: 'reply' },
      { text: '。刚才翻到钟楼那一页，正好夹着一张' },
      { text: '没寄出的信笺', hl: 'reply' },
      { text: '。」' },
    ],
    traceChips: ['命中 3 条设定', '0 冲突', 'Trace 已落盘'],
    portraitAlt: '暖色光影中的诺姆半身插画',
    pause: '暂停',
    play: '继续',
    replay: '重播',
  },
  en: {
    promptLabel: 'Player input',
    userBefore: 'You sit beside her: “What ',
    userKeyword: 'book',
    userAfter: ' are you reading?”',
    steps: [
      {
        num: '01',
        tag: 'Core lore',
        tone: 'lore',
        segments: [
          { text: 'Loaded ' },
          { text: 'Nom · Old-town archivist', hl: 'lore' },
          { text: ', who reads the ' },
          { text: 'harbor almanac', hl: 'lore' },
          { text: ' by the window after rain.' },
        ],
      },
      {
        num: '02',
        tag: 'Keyword trigger',
        tone: 'trigger',
        segments: [
          { text: 'Matched “book” → recalls ' },
          { text: 'Window Reading', hl: 'trigger' },
          { text: ': page 42 holds an ' },
          { text: 'unsent clocktower letter', hl: 'trigger' },
          { text: '.' },
        ],
      },
      {
        num: '03',
        tag: 'Agent thought',
        tone: 'thought',
        segments: [
          { text: 'Choose to ' },
          { text: 'hold the letter back', hl: 'thought' },
          { text: '—angle the spine slightly toward the player as a quiet hook.' },
        ],
      },
    ],
    replySegments: [
      { text: '“An old ' },
      { text: 'harbor almanac', hl: 'reply' },
      { text: '. I just reached the clocktower chapter—and found an ' },
      { text: 'unsent letter', hl: 'reply' },
      { text: ' tucked inside.”' },
    ],
    traceChips: ['3 entries active', '0 collisions', 'Trace logged'],
    portraitAlt: 'Portrait of Nom bathed in warm golden light',
    pause: 'Pause',
    play: 'Play',
    replay: 'Replay',
  },
  ja: {
    promptLabel: 'ユーザー入力',
    userBefore: '隣に腰を下ろす。「どんな',
    userKeyword: '本',
    userAfter: 'を読んでいるの？」',
    steps: [
      {
        num: '01',
        tag: '常駐設定',
        tone: 'lore',
        segments: [
          { text: '読み込み：' },
          { text: 'ノム · 旧市街の資料整理員', hl: 'lore' },
          { text: '。雨上がりは窓辺で ' },
          { text: '旧市街水文誌', hl: 'lore' },
          { text: ' を開く。' },
        ],
      },
      {
        num: '02',
        tag: 'キーワード一致',
        tone: 'trigger',
        segments: [
          { text: '「本」に一致 → ' },
          { text: '窓辺の読書', hl: 'trigger' },
          { text: '：42 頁に ' },
          { text: '未投函の時計塔の手紙', hl: 'trigger' },
          { text: ' が挟まっている。' },
        ],
      },
      {
        num: '03',
        tag: 'Agent の思考',
        tone: 'thought',
        segments: [
          { text: '手紙は ' },
          { text: 'まだ取り出さない', hl: 'thought' },
          { text: '。本の背を少しこちらへ傾け、会話の余白を残す。' },
        ],
      },
    ],
    replySegments: [
      { text: '「古い' },
      { text: '水文誌', hl: 'reply' },
      { text: 'だよ。時計塔の頁を開いたら、' },
      { text: '出されなかった手紙', hl: 'reply' },
      { text: 'が挟まっていてね。」' },
    ],
    traceChips: ['設定 3 件適用', '競合 0', 'Trace 記録済'],
    portraitAlt: '暖かな木漏れ日の中のノム',
    pause: '一時停止',
    play: '再生',
    replay: 'もう一度',
  },
  ko: {
    promptLabel: '사용자 입력',
    userBefore: '그녀 곁에 앉는다. 「무슨 ',
    userKeyword: '책',
    userAfter: '을 읽고 있어요?」',
    steps: [
      {
        num: '01',
        tag: '상시 설정',
        tone: 'lore',
        segments: [
          { text: '불러옴: ' },
          { text: '노므 · 구시가지 기록원', hl: 'lore' },
          { text: '. 비가 갠 뒤 창가에서 ' },
          { text: '구시가지 수문지', hl: 'lore' },
          { text: '를 펼친다.' },
        ],
      },
      {
        num: '02',
        tag: '키워드 일치',
        tone: 'trigger',
        segments: [
          { text: '「책」 일치 → ' },
          { text: '창가 독서', hl: 'trigger' },
          { text: ': 42쪽에 ' },
          { text: '부치지 못한 시계탑 편지', hl: 'trigger' },
          { text: '가 끼워져 있다.' },
        ],
      },
      {
        num: '03',
        tag: 'Agent 생각',
        tone: 'thought',
        segments: [
          { text: '편지는 ' },
          { text: '바로 꺼내지 않는다', hl: 'thought' },
          { text: '. 책등만 살짝 돌려 대화의 여운을 남긴다.' },
        ],
      },
    ],
    replySegments: [
      { text: '「오래된 ' },
      { text: '수문지', hl: 'reply' },
      { text: '예요. 시계탑 쪽을 펼쳤는데 ' },
      { text: '부치지 못한 편지', hl: 'reply' },
      { text: '가 끼어 있더라고요.」' },
    ],
    traceChips: ['설정 3건 적용', '충돌 0', 'Trace 기록됨'],
    portraitAlt: '따뜻한 빛 속의 노므 초상 일러스트',
    pause: '일시정지',
    play: '재생',
    replay: '다시 보기',
  },
}

const TOTAL_MS = 13000

function renderSegments(segments: TextSegment[]) {
  return segments.map((seg, i) =>
    seg.hl ? (
      <mark key={i} className={`pb-hl pb-hl--${seg.hl}`}>{seg.text}</mark>
    ) : (
      <span key={i}>{seg.text}</span>
    ),
  )
}

export default function PromptBuilderStage({
  portrait,
  locale = 'zh-CN',
  active = false,
}: {
  portrait: string
  locale?: SiteLocale
  active?: boolean
}) {
  const c = copyByLocale[locale]
  const reduced = useReducedMotion()
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const imgRef = useRef<HTMLImageElement>(null)
  const elapsedRef = useRef(0)
  const lastDrawRef = useRef(0)
  const canvasClearedRef = useRef(true)
  const prevActiveRef = useRef(false)
  const [phase, setPhase] = useState(0)
  const [playing, setPlaying] = useState(true)
  const [pixels, setPixels] = useState<BrailleCell[] | null>(null)
  const [imgFailed, setImgFailed] = useState(false)

  const phaseFor = (p: number) => {
    if (p >= 1) return 8
    if (p >= 0.84) return 7
    if (p >= 0.58) return 6
    if (p >= 0.47) return 5
    if (p >= 0.34) return 4
    if (p >= 0.21) return 3
    if (p >= 0.11) return 2
    if (p >= 0.07) return 1
    return 0
  }

  const drawBraille = (p: number, force = false) => {
    const img = imgRef.current
    if (img) {
      img.style.opacity = reduced ? '1' : String(ramp(p, 0.82, 0.95))
    }
    const el = canvasRef.current
    if (!el || !pixels) return
    const ctx = el.getContext('2d')
    if (!ctx) return
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    if (el.width !== 480 * dpr) {
      el.width = 480 * dpr
      el.height = 700 * dpr
    }
    if (reduced || p < 0.58 || p >= 0.95) {
      if (!canvasClearedRef.current || force) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
        ctx.clearRect(0, 0, 480, 700)
        canvasClearedRef.current = true
      }
      return
    }
    const now = performance.now()
    if (!force && now - lastDrawRef.current < 36) return
    lastDrawRef.current = now
    canvasClearedRef.current = false

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, 480, 700)
    ctx.textAlign = 'center'
    ctx.font = '10px "Apple Braille", "Segoe UI Symbol", monospace'
    const wave = ramp(p, 0.58, 0.82) * 1.35
    const fade = 1 - ramp(p, 0.82, 0.95)
    for (let row = 0; row < 70; row++) {
      for (let col = 0; col < 48; col++) {
        const dist = Math.hypot((col + 0.5) / 48 - 0.18, (row + 0.5) / 70 - 0.18)
        const alpha = clamp((wave - dist) * 12) * fade
        if (!alpha) continue
        const cell = pixels[row * 48 + col]
        ctx.fillStyle = `rgba(${cell.r},${cell.g},${cell.b},${alpha * cell.alpha})`
        ctx.fillText(cell.char, col * 10 + 5, row * 10 + 9)
      }
    }
  }

  // Sample official portrait into real color Braille cells
  useEffect(() => {
    const image = new Image()
    image.onload = () => {
      try {
        const sample = document.createElement('canvas')
        sample.width = 48 * 2
        sample.height = 70 * 4
        const ctx = sample.getContext('2d')
        if (!ctx) return
        ctx.drawImage(image, 0, 0, 48 * 2, 70 * 4)
        setPixels(brailleCells(ctx.getImageData(0, 0, 48 * 2, 70 * 4).data, 48, 70))
      } catch {
        setImgFailed(true)
      }
    }
    image.onerror = () => setImgFailed(true)
    image.src = portrait
    return () => { image.onload = null; image.onerror = null }
  }, [portrait])

  // Whenever user switches into Stage 02 (active false -> true), replay from 0 so the right-to-left ribbon entrance is unmistakable!
  useEffect(() => {
    if (active && !prevActiveRef.current && !reduced) {
      elapsedRef.current = 0
      setPhase(0)
      drawBraille(0, true)
      setPlaying(true)
    }
    prevActiveRef.current = active
  }, [active, reduced])

  // Sync portrait opacity when reduced motion is active
  useEffect(() => {
    if (reduced) drawBraille(1, true)
  }, [reduced, pixels])

  // Progress timeline: discrete milestone state (8 updates total) + ref-driven Canvas (~28fps)
  useEffect(() => {
    if (!active || !playing || reduced || (!pixels && !imgFailed)) return
    let raf = 0
    let prev = 0
    const tick = (now: number) => {
      if (prev) elapsedRef.current = Math.min(TOTAL_MS, elapsedRef.current + now - prev)
      prev = now
      const p = elapsedRef.current / TOTAL_MS
      const nextPhase = phaseFor(p)
      setPhase((cur) => (cur === nextPhase ? cur : nextPhase))
      drawBraille(p)
      if (elapsedRef.current < TOTAL_MS) raf = requestAnimationFrame(tick)
      else {
        drawBraille(1, true)
        setPlaying(false)
      }
    }
    const syncVis = () => {
      cancelAnimationFrame(raf)
      prev = 0
      if (!document.hidden) raf = requestAnimationFrame(tick)
    }
    syncVis()
    document.addEventListener('visibilitychange', syncVis)
    return () => {
      cancelAnimationFrame(raf)
      document.removeEventListener('visibilitychange', syncVis)
    }
  }, [active, playing, reduced, pixels, imgFailed])

  const effectivePhase = reduced ? 8 : phase
  const keywordLit = effectivePhase >= 1
  const ribbonOpen = effectivePhase >= 2
  const stepCount = effectivePhase >= 5 ? 3 : effectivePhase >= 4 ? 2 : effectivePhase >= 3 ? 1 : 0
  const artStarted = effectivePhase >= 6
  const replyReady = effectivePhase >= 7

  const replay = () => {
    elapsedRef.current = 0
    setPhase(0)
    drawBraille(0, true)
    setPlaying(true)
  }

  return (
    <div className="pb-stage">
      {/* Phase 0 Anchor: Quiet user input sitting in open negative space */}
      <div className="pb-prompt-bar">
        <div className="pb-prompt-sentence">
          <span className="pb-prompt-label">{c.promptLabel}</span>
          <p className="pb-prompt-text">
            {c.userBefore}
            <mark data-lit={keywordLit ? 'true' : 'false'}>{c.userKeyword}</mark>
            {c.userAfter}
          </p>
        </div>

        <div className="pb-controls">
          <button
            type="button"
            className="bs-pause"
            onClick={() => {
              if (effectivePhase >= 8) replay()
              else setPlaying((v) => !v)
            }}
          >
            {playing && effectivePhase < 8 ? c.pause : c.play}
          </button>
          <button type="button" className="bs-pause" onClick={replay}>
            {c.replay}
          </button>
        </div>
      </div>

      {/* Horizontal Grey Ribbon: starts completely off-right and slashes in from right to left */}
      <div className="pb-ribbon-track">
        <div className="pb-ribbon" data-open={ribbonOpen ? 'true' : 'false'}>
          <div className="pb-ribbon__inner">
            {/* Left column: Human-readable AI reading + Agent thought + Reply with inline highlight blocks */}
            <div className="pb-stream">
              {c.steps.map((step, idx) => (
                <div
                  key={step.num}
                  className="pb-thought"
                  data-visible={idx < stepCount ? 'true' : 'false'}
                >
                  <span className={`pb-thought__tag pb-thought__tag--${step.tone}`}>
                    {step.num} · {step.tag}
                  </span>
                  <p className="pb-thought__body">{renderSegments(step.segments)}</p>
                </div>
              ))}

              <div className="pb-reply-block" data-visible={replyReady ? 'true' : 'false'}>
                <p className="pb-reply">{renderSegments(c.replySegments)}</p>
                <div className="pb-trace-row">
                  {c.traceChips.map((chip) => (
                    <span key={chip} className="pb-trace-chip">{chip}</span>
                  ))}
                </div>
              </div>
            </div>

            {/* Right column: Dedicated Braille-to-Portrait frame */}
            <figure className="pb-art" data-visible={artStarted ? 'true' : 'false'}>
              <div className="pb-art__frame">
                <canvas ref={canvasRef} className="pb-art__canvas" aria-hidden="true" />
                <img
                  ref={imgRef}
                  src={portrait}
                  alt={c.portraitAlt}
                  style={{ opacity: reduced ? 1 : 0 }}
                />
              </div>
            </figure>
          </div>
        </div>
      </div>
    </div>
  )
}
