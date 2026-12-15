import type { SiteLocale } from '../../lib/i18n'
import { getHomeDemoText } from '../../data/home-demo-copy'
import { brailleCells, type BrailleCell } from '../../lib/braille-cells'
import { useEffect, useRef, useState } from 'react'
import { Pause, Play, RotateCcw } from 'lucide-react'
import { useReducedMotion } from 'motion/react'
import PresetAssembly from './PresetAssembly'
import './prompt-composition.css'

const phases = ['预设骨架', 'Lore 注入', 'Session 与 Narrative', '用户输入', '回应'] as const
const duration = 22000
const clamp = (n: number) => Math.max(0, Math.min(1, n))
const ramp = (p: number, a: number, b: number) => clamp((p - a) / (b - a))

/** Fixed context-composition example; the illustration visualizes the scene, not image generation. */
export default function PromptComposition({
  portrait,
  locale = 'zh-CN',
  embedded = false,
  active: externalActive,
}: {
  portrait: string
  locale?: SiteLocale
  embedded?: boolean
  active?: boolean
}) {
  const text = getHomeDemoText(locale)
  const root = useRef<HTMLElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const elapsed = useRef(0)
  const [progress, setProgress] = useState(0)
  const [playing, setPlaying] = useState(true)
  const [visible, setVisible] = useState(false)
  const [pixels, setPixels] = useState<BrailleCell[] | null>(null)
  const [imageFailed, setImageFailed] = useState(false)
  const reduced = useReducedMotion()
  const p = reduced ? 1 : progress
  const phase = p < .12 ? 0 : p < .39 ? 1 : p < .58 ? 2 : p < .72 ? 3 : 4
  const isActive = externalActive ?? visible

  useEffect(() => {
    if (externalActive !== undefined) return
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting))
    observer.observe(root.current!)
    return () => observer.disconnect()
  }, [externalActive])

  useEffect(() => {
    const image = new Image()
    image.onload = () => {
      const sample = document.createElement('canvas')
      sample.width = 48 * 2
      sample.height = 70 * 4
      const context = sample.getContext('2d')!
      context.drawImage(image, 0, 0, 48 * 2, 70 * 4)
      setPixels(brailleCells(context.getImageData(0, 0, 48 * 2, 70 * 4).data, 48, 70))
    }
    image.onerror = () => setImageFailed(true)
    image.src = portrait
    return () => { image.onload = null; image.onerror = null }
  }, [portrait])

  useEffect(() => {
    if (!playing || !isActive || reduced || (!pixels && !imageFailed)) return
    let frame = 0
    let previous = 0
    const tick = (now: number) => {
      if (previous) elapsed.current = Math.min(duration, elapsed.current + now - previous)
      previous = now
      setProgress(elapsed.current / duration)
      if (elapsed.current < duration) frame = requestAnimationFrame(tick)
      else setPlaying(false)
    }
    const syncVisibility = () => {
      cancelAnimationFrame(frame)
      previous = 0
      if (!document.hidden) frame = requestAnimationFrame(tick)
    }
    syncVisibility()
    document.addEventListener('visibilitychange', syncVisibility)
    return () => {
      cancelAnimationFrame(frame)
      document.removeEventListener('visibilitychange', syncVisibility)
    }
  }, [playing, isActive, reduced, pixels, imageFailed])

  useEffect(() => {
    const element = canvas.current!
    const context = element.getContext('2d')
    if (!context || !pixels) return
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    if (element.width !== 480 * dpr) {
      element.width = 480 * dpr
      element.height = 700 * dpr
    }
    context.setTransform(dpr, 0, 0, dpr, 0, 0)
    context.clearRect(0, 0, 480, 700)
    if (reduced || p < .72 || p >= .96) return
    context.textAlign = 'center'
    context.font = '10px "Apple Braille", "Segoe UI Symbol", monospace'
    const wave = ramp(p, .72, .87) * 1.3
    const fade = 1 - ramp(p, .87, .96)
    for (let row = 0; row < 70; row++) {
      for (let col = 0; col < 48; col++) {
        // Reveal the scene only after the message tree has been assembled.
        const distance = Math.hypot((col + .5) / 48 - .18, (row + .5) / 70 - .18)
        const alpha = clamp((wave - distance) * 12) * fade
        if (!alpha) continue
        const cell = pixels[row * 48 + col]
        context.fillStyle = `rgba(${cell.r},${cell.g},${cell.b},${alpha * cell.alpha})`
        context.fillText(cell.char, col * 10 + 5, row * 10 + 9)
      }
    }
  }, [p, pixels, reduced])

  const seek = (value: number) => {
    elapsed.current = value * duration
    setProgress(value)
    setPlaying(false)
  }
  const promptIntro: Record<SiteLocale, string> = {
    'zh-CN': '预设搭起装配骨架，语义锚点各归其位不打架。AI 突然漏了设定？点开这一轮的 Trace 记录，哪条世界书触发了、排在什么位置一目了然。',
    en: 'Presets form the assembly skeleton and semantic anchors keep layers from colliding. Model missed a detail? Open that turn’s Trace to see exactly which lore fired and where.',
    ja: 'プリセットが骨格を組み、セマンティックアンカーで設定の衝突を防止。設定が抜けたときも、そのターンの Trace を開けば発火した設定と配置が一目で分かります。',
    ko: '프리셋이 조립 골격을 만들고 시맨틱 앵커가 설정 충돌을 막습니다. 모델이 설정을 놓쳤다면 해당 턴의 Trace를 열어 어떤 세계관이 어디에 들어갔는지 바로 확인하세요.',
  }
  const heading = (
    <>
      <h2 id="prompt-composition-title">{text("从设定编排")}<br />{text("到角色回应")}</h2>
      <p className="prompt-composition__intro">{promptIntro[locale]}</p>
    </>
  )
  return <section ref={root} id="prompt-builder" lang={locale} className="prompt-composition" data-embedded={embedded ? 'true' : undefined} aria-labelledby="prompt-composition-title">
    {embedded && <header className="prompt-composition__heading">{heading}</header>}
    <div className="prompt-composition__layout">
      <div className="prompt-composition__copy">
        {!embedded && heading}
        <div className="prompt-composition__assembly-stage">
          <div className="prompt-composition__assembly-size" aria-hidden="true" inert><PresetAssembly locale={locale} progress={1} /></div>
          <div className="prompt-composition__assembly-live"><PresetAssembly locale={locale} progress={p} /></div>
        </div>
        <div className="prompt-composition__controls">
          <nav className="prompt-composition__chapters" aria-label={text("上下文编排演示阶段")}>
            {phases.map((source, i) => <button key={source} type="button" aria-label={text(source)} title={text(source)} aria-pressed={phase === i} disabled={!!reduced} onClick={() => seek([.115, .38, .57, .70, 1][i])}><span className="prompt-composition__step" /></button>)}
          </nav>
          <div className="prompt-composition__playback">
            <button type="button" disabled={!!reduced} onClick={() => {
              if (progress >= 1) { elapsed.current = 0; setProgress(0); setPlaying(true) }
              else setPlaying(value => !value)
            }}>{playing && progress < 1 ? <Pause size={14} /> : <Play size={14} />}{playing && progress < 1 ? text("暂停") : text("播放")}</button>
            <button type="button" disabled={!!reduced} onClick={() => { elapsed.current = 0; setProgress(0); setPlaying(true) }}><RotateCcw size={14} />{text("重播")}</button>
          </div>
        </div>
      </div>
      <figure className="prompt-composition__art">
        <div className="prompt-composition__picture">
          <canvas ref={canvas} className="prompt-composition__flow" aria-hidden="true" />
          <img src={portrait} alt={text("夜色中的诺姆坐在窗边，膝上摊开一本书")} style={{ opacity: ramp(p, .87, .96) }} />
        </div>
        <figcaption style={{ opacity: ramp(p, .94, 1) }}>{text("「刚读到有趣的地方。")}<br />{text("要一起看吗？」")}</figcaption>
        {imageFailed && <p role="status">{text("插画未能加载，请刷新后重试。")}</p>}
      </figure>
    </div>
  </section>
}
