import { useRef } from 'react'
import { useInView, useReducedMotion } from 'motion/react'
import SiteMotion from '../motion/SiteMotion'
import type { DisplayImage } from '../../lib/site-images'
import './brand-welcome.css'
import BrandAsciiReveal from './BrandAsciiReveal'

export type BrandWelcomeCopy = { label: string; slogan: string; slogans: string[]; download: string }
type Props = {
  logo: DisplayImage
  id: string
  copy: Pick<BrandWelcomeCopy, 'label'>
}

/** 品牌盲文粒子入场过渡头，下方紧接纸感核心差异对照区。 */
export default function BrandWelcome(props: Props) {
  return <SiteMotion><WelcomeScene {...props} /></SiteMotion>
}

function WelcomeScene({ logo, id, copy }: Props) {
  const root = useRef<HTMLElement>(null)
  const entered = useInView(root, { once: true, amount: 0.2 })
  const reducedMotion = useReducedMotion()
  const visible = entered || !!reducedMotion

  return <section ref={root} id={id} className="brand-welcome" aria-label={copy.label}>
    <div className="brand-welcome__desk">
      <div className="brand-welcome__logo-position">
        <BrandAsciiReveal src={logo.src} ratio={logo.width / logo.height} entered={visible} reduced={!!reducedMotion} delay={0} logo>
          <img className="brand-welcome__logo" src={logo.src} srcSet={logo.srcSet} sizes="(max-width: 640px) 62vw, 360px" width={logo.width} height={logo.height} alt="Loom Studio" draggable={false} />
        </BrandAsciiReveal>
      </div>
    </div>
  </section>
}
