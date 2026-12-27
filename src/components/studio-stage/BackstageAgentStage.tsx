import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'motion/react'
import type { SiteLocale } from '../../lib/i18n'

interface BeatItem {
  num: string
  scene: string
  quote: string
  voiceLabel: string
  voice: string
  agent: 'narrative' | 'planner' | 'scribe'
  agentName: string
  color: string
  activeFile: string
  files: { name: string; status: 'idle' | 'created' | 'updated' | 'deleted'; tag?: string }[]
  heading: string
  staticLines: { type: 'normal' | 'add' | 'del'; text: string }[]
  typingLine: string
  handoff: string
}

const beatsByLocale: Record<SiteLocale, BeatItem[]> = {
  'zh-CN': [
    {
      num: '01',
      scene: '/images/nom/banners/nom-banner-005.png',
      quote: '「也许，旧街上有人认得这个落款。」她把信收进书里，还没说出口的答案先留在另一页。',
      voiceLabel: '【归档回声】',
      voice: '她合上书页的动作太轻了——那枚落款已记入伏笔表，走到旧街时会自然浮出来。',
      agent: 'narrative',
      agentName: '叙事 Agent',
      color: '#57b9e8',
      activeFile: '伏笔.md',
      files: [{ name: '伏笔.md', status: 'created', tag: '+1' }],
      heading: '# 伏笔清单',
      staticLines: [{ type: 'add', text: '+ [未回收] 钟楼来信的匿名落款（水文志第 42 页）' }],
      typingLine: '+ 触发条件：抵达旧街书店，或再次翻开水文志',
      handoff: '伏笔.md · 1 条待回收',
    },
    {
      num: '02',
      scene: '/images/nom/banners/nom-banner-008.png',
      quote: '雨停后石板路反着路灯的光。你们决定顺着钟楼方向往旧街走，找找寄信人。',
      voiceLabel: '【结构直觉】',
      voice: '路线定型了。趁正文还在走石板路，先把第二幕的节点排好，不抢你的画面。',
      agent: 'planner',
      agentName: '策划 Agent',
      color: '#b69af7',
      activeFile: '章节大纲.md',
      files: [
        { name: '伏笔.md', status: 'idle' },
        { name: '章节大纲.md', status: 'updated', tag: '改' },
      ],
      heading: '# 钟楼来信 · 章节大纲',
      staticLines: [{ type: 'normal', text: '  第一幕 · 雨停后在窗边发现夹在书里的信件。' }],
      typingLine: '+ 第二幕 · 沿旧街寻找认得落款的人（保留两条岔路）。',
      handoff: '章节大纲.md · 第二幕就绪',
    },
    {
      num: '03',
      scene: '/images/nom/banners/nom-banner-007.png',
      quote: '旧书店老板推了推老花镜，认出那是三年前钟楼修表匠的印章——但对方已经搬去了港口。',
      voiceLabel: '【长期记忆】',
      voice: '新人物上线。修表匠与书店老板的关联已写入图谱，过三十轮也不会记串。',
      agent: 'scribe',
      agentName: '记录 Agent',
      color: '#e9b65b',
      activeFile: '人物关系.md',
      files: [
        { name: '伏笔.md', status: 'idle' },
        { name: '章节大纲.md', status: 'idle' },
        { name: '人物关系.md', status: 'created', tag: '+2' },
      ],
      heading: '# 人物关系',
      staticLines: [{ type: 'add', text: '+ 旧书店老板 → 钟楼修表匠：认出三年前的落款印章' }],
      typingLine: '+ 当前去向：修表匠已迁至港口仓库区',
      handoff: '人物关系.md · +2 节点',
    },
    {
      num: '04',
      scene: '/images/nom/banners/nom-banner-016.png',
      quote: '你没有去翻仓库的侧门，而是直接敲响了港口灯塔下那扇亮着灯的木门。',
      voiceLabel: '【剪枝判断】',
      voice: '既然走正门，先前备用的潜入分支就不必占空间了。清理干净，工作区保持利落。',
      agent: 'planner',
      agentName: '策划 Agent',
      color: '#b69af7',
      activeFile: '备选开场.md',
      files: [
        { name: '伏笔.md', status: 'idle' },
        { name: '人物关系.md', status: 'idle' },
        { name: '备选开场.md', status: 'deleted', tag: '删' },
        { name: 'MEMORY.md', status: 'updated', tag: '改' },
      ],
      heading: '# 备选开场（已废弃）',
      staticLines: [{ type: 'del', text: '- 备选线 B：绕过码头铁网，从仓库侧窗潜入' }],
      typingLine: '→ 已由主线「直接敲门」替代，移出活跃工作区。',
      handoff: '备选开场.md · 已移除',
    },
    {
      num: '05',
      scene: '/images/nom/banners/nom-banner-018.png',
      quote: '门开时，修表匠一眼认出了诺姆手里那本水文志：「果然还是寄到你手上了。」',
      voiceLabel: '【闭环回收】',
      voice: '第一幕埋下的落款在此刻自然扣上。伏笔标记为已回收，正文里无需任何生硬提示。',
      agent: 'narrative',
      agentName: '叙事 Agent',
      color: '#57b9e8',
      activeFile: '伏笔.md',
      files: [
        { name: '伏笔.md', status: 'updated', tag: '回收' },
        { name: '人物关系.md', status: 'idle' },
        { name: 'MEMORY.md', status: 'updated', tag: '同步' },
      ],
      heading: '# 伏笔清单',
      staticLines: [{ type: 'add', text: '+ [已回收] 钟楼来信的匿名落款 → 港口修表匠亲手寄出' }],
      typingLine: '+ 写入 MEMORY.md：水文志第 42 页信笺完成交接',
      handoff: '剧情记忆 · 全部同步',
    },
  ],
  en: [
    {
      num: '01',
      scene: '/images/nom/banners/nom-banner-005.png',
      quote: '“Maybe someone along the old street recognizes this signature.” She tucks the letter back into her book.',
      voiceLabel: '[Archive Echo]',
      voice: 'She closed the page lightly—yet the unsigned seal is already logged for when you reach the old street.',
      agent: 'narrative',
      agentName: 'Narrative Agent',
      color: '#57b9e8',
      activeFile: 'foreshadow.md',
      files: [{ name: 'foreshadow.md', status: 'created', tag: '+1' }],
      heading: '# Foreshadowing',
      staticLines: [{ type: 'add', text: '+ [Open] Unsigned clocktower letter (Almanac p.42)' }],
      typingLine: '+ Trigger: Reaching the old bookshop or reopening the book',
      handoff: 'foreshadow.md · 1 open thread',
    },
    {
      num: '02',
      scene: '/images/nom/banners/nom-banner-008.png',
      quote: 'Rainwater catches the lamplight on the cobbles as you head down toward the clocktower.',
      voiceLabel: '[Plot Sense]',
      voice: 'Route locked. Sketching Act II nodes off-stage so the prose stays uninterrupted.',
      agent: 'planner',
      agentName: 'Planner Agent',
      color: '#b69af7',
      activeFile: 'outline.md',
      files: [
        { name: 'foreshadow.md', status: 'idle' },
        { name: 'outline.md', status: 'updated', tag: 'edit' },
      ],
      heading: '# Clocktower Letter · Outline',
      staticLines: [{ type: 'normal', text: '  Act I · Letter discovered by the window after the rain.' }],
      typingLine: '+ Act II · Trace the seal along the old street (2 branches).',
      handoff: 'outline.md · Act II ready',
    },
    {
      num: '03',
      scene: '/images/nom/banners/nom-banner-007.png',
      quote: 'The bookseller lowers his glasses—it’s the old watchmaker’s stamp, though he moved down to the harbor.',
      voiceLabel: '[Long Memory]',
      voice: 'New character link recorded so names and locations stay consistent thirty turns later.',
      agent: 'scribe',
      agentName: 'Scribe Agent',
      color: '#e9b65b',
      activeFile: 'relations.md',
      files: [
        { name: 'foreshadow.md', status: 'idle' },
        { name: 'outline.md', status: 'idle' },
        { name: 'relations.md', status: 'created', tag: '+2' },
      ],
      heading: '# Relations',
      staticLines: [{ type: 'add', text: '+ Bookseller → Watchmaker: recognizes the 3-year-old stamp' }],
      typingLine: '+ Current location: Relocated to the harbor warehouse district',
      handoff: 'relations.md · +2 nodes',
    },
    {
      num: '04',
      scene: '/images/nom/banners/nom-banner-016.png',
      quote: 'Instead of slipping around the side gate, you knock straight on the lit wooden door beneath the lighthouse.',
      voiceLabel: '[Branch Prune]',
      voice: 'Front door chosen. Removing the unused stealth draft to keep the workspace clean.',
      agent: 'planner',
      agentName: 'Planner Agent',
      color: '#b69af7',
      activeFile: 'alt-opening.md',
      files: [
        { name: 'foreshadow.md', status: 'idle' },
        { name: 'relations.md', status: 'idle' },
        { name: 'alt-opening.md', status: 'deleted', tag: 'del' },
        { name: 'MEMORY.md', status: 'updated', tag: 'edit' },
      ],
      heading: '# Alt Opening (Pruned)',
      staticLines: [{ type: 'del', text: '- Branch B: Climb the dock fence into the side window' }],
      typingLine: '→ Superseded by knocking directly; removed from active workspace.',
      handoff: 'alt-opening.md · pruned',
    },
    {
      num: '05',
      scene: '/images/nom/banners/nom-banner-018.png',
      quote: 'When the door opens, the watchmaker spots the almanac at once: “So it really did reach you.”',
      voiceLabel: '[Payoff Closed]',
      voice: 'The Act I seal lands naturally without a single pop-up. Marked resolved in memory.',
      agent: 'narrative',
      agentName: 'Narrative Agent',
      color: '#57b9e8',
      activeFile: 'foreshadow.md',
      files: [
        { name: 'foreshadow.md', status: 'updated', tag: 'done' },
        { name: 'relations.md', status: 'idle' },
        { name: 'MEMORY.md', status: 'updated', tag: 'sync' },
      ],
      heading: '# Foreshadowing',
      staticLines: [{ type: 'add', text: '+ [Resolved] Unsigned letter → sent by the harbor watchmaker' }],
      typingLine: '+ Synced to MEMORY.md: Almanac p.42 letter delivered',
      handoff: 'Story memory · synced',
    },
  ],
  ja: [
    {
      num: '01',
      scene: '/images/nom/banners/nom-banner-005.png',
      quote: '「旧市街なら、この署名に見覚えのある人がいるかも。」彼女は手紙を本に挟み、答えを次の頁へ預けた。',
      voiceLabel: '【記録の残響】',
      voice: '静かに本を閉じただけ。でもその署名は伏線リストに刻まれた。',
      agent: 'narrative',
      agentName: '叙事 Agent',
      color: '#57b9e8',
      activeFile: '伏線.md',
      files: [{ name: '伏線.md', status: 'created', tag: '+1' }],
      heading: '# 伏線リスト',
      staticLines: [{ type: 'add', text: '+ [未回収] 時計塔の手紙の署名（水文誌 42 頁）' }],
      typingLine: '+ 条件：旧市街の古書店に着くか、本を再び開く',
      handoff: '伏線.md · 未回収 1 件',
    },
    {
      num: '02',
      scene: '/images/nom/banners/nom-banner-008.png',
      quote: '雨上がりの石畳が街灯を映す。二人は時計塔のほうへ歩き出した。',
      voiceLabel: '【構成の直感】',
      voice: 'ルートが定まった。本文を邪魔せず裏方で第二幕の骨組みを組んでおく。',
      agent: 'planner',
      agentName: '企画 Agent',
      color: '#b69af7',
      activeFile: '章構成.md',
      files: [
        { name: '伏線.md', status: 'idle' },
        { name: '章構成.md', status: 'updated', tag: '更新' },
      ],
      heading: '# 時計塔の手紙 · 章構成',
      staticLines: [{ type: 'normal', text: '  第一幕 · 雨上がりの窓辺で手紙を見つける。' }],
      typingLine: '+ 第二幕 · 旧市街で差出人を辿る（2 ルート保持）。',
      handoff: '章構成.md · 第二幕準備完了',
    },
    {
      num: '03',
      scene: '/images/nom/banners/nom-banner-007.png',
      quote: '古書店の店主は眼鏡をずらし、三年前の時計職人の印だと気づいた——彼は港へ移ったという。',
      voiceLabel: '【長期記憶】',
      voice: '人物のつながりを記録。何十ターン後でも食い違わない。',
      agent: 'scribe',
      agentName: '記録 Agent',
      color: '#e9b65b',
      activeFile: '人物関係.md',
      files: [
        { name: '伏線.md', status: 'idle' },
        { name: '章構成.md', status: 'idle' },
        { name: '人物関係.md', status: 'created', tag: '+2' },
      ],
      heading: '# 人物関係',
      staticLines: [{ type: 'add', text: '+ 古書店主 → 時計職人：三年前の印章を識別' }],
      typingLine: '+ 現在地：港の倉庫地区へ転居',
      handoff: '人物関係.md · +2 ノード',
    },
    {
      num: '04',
      scene: '/images/nom/banners/nom-banner-016.png',
      quote: '裏口へ回らず、灯台の下で明かりの灯る木の扉をまっすぐ叩いた。',
      voiceLabel: '【分岐整理】',
      voice: '正面から入るなら潜入案は不要。作業領域を軽く保つ。',
      agent: 'planner',
      agentName: '企画 Agent',
      color: '#b69af7',
      activeFile: '別案.md',
      files: [
        { name: '伏線.md', status: 'idle' },
        { name: '人物関係.md', status: 'idle' },
        { name: '別案.md', status: 'deleted', tag: '削除' },
        { name: 'MEMORY.md', status: 'updated', tag: '更新' },
      ],
      heading: '# 別案（破棄）',
      staticLines: [{ type: 'del', text: '- ルート B：倉庫の側窓から潜入する' }],
      typingLine: '→ 正面訪問に統合し、作業ファイルから除外。',
      handoff: '別案.md · 整理済み',
    },
    {
      num: '05',
      scene: '/images/nom/banners/nom-banner-018.png',
      quote: '扉が開くと、時計職人はノムの本にすぐ気づいた。「やはり君のところへ届いたか。」',
      voiceLabel: '【回収完了】',
      voice: '第一幕の伏線が自然につながる。MEMORY.md へ同期完了。',
      agent: 'narrative',
      agentName: '叙事 Agent',
      color: '#57b9e8',
      activeFile: '伏線.md',
      files: [
        { name: '伏線.md', status: 'updated', tag: '回収' },
        { name: '人物関係.md', status: 'idle' },
        { name: 'MEMORY.md', status: 'updated', tag: '同期' },
      ],
      heading: '# 伏線リスト',
      staticLines: [{ type: 'add', text: '+ [回収済] 匿名の手紙 → 港の時計職人が送付' }],
      typingLine: '+ MEMORY.md へ同期：水文誌 42 頁の件が完了',
      handoff: '物語記憶 · 同期済み',
    },
  ],
  ko: [
    {
      num: '01',
      scene: '/images/nom/banners/nom-banner-005.png',
      quote: '「구시가지라면 이 서명을 알아보는 사람이 있을지도 몰라요.」 그녀는 편지를 책 사이에 접어 넣었다.',
      voiceLabel: '【기록의 잔향】',
      voice: '가볍게 책을 덮었을 뿐이지만, 서명은 이미 복선 목록에 기록됐다.',
      agent: 'narrative',
      agentName: '서사 Agent',
      color: '#57b9e8',
      activeFile: '복선.md',
      files: [{ name: '복선.md', status: 'created', tag: '+1' }],
      heading: '# 복선 목록',
      staticLines: [{ type: 'add', text: '+ [미회수] 시계탑 편지의 익명 서명 (수문지 42쪽)' }],
      typingLine: '+ 조건: 구시가지 헌책방 도착 또는 책 다시 펼치기',
      handoff: '복선.md · 미회수 1건',
    },
    {
      num: '02',
      scene: '/images/nom/banners/nom-banner-008.png',
      quote: '비 갠 돌바닥에 가로등이 비친다. 둘은 시계탑 쪽 구시가지로 발걸음을 옮겼다.',
      voiceLabel: '【구성 직감】',
      voice: '경로가 잡혔다. 본문을 방해하지 않고 무대 뒤에서 2막 뼈대를 세운다.',
      agent: 'planner',
      agentName: '기획 Agent',
      color: '#b69af7',
      activeFile: '개요.md',
      files: [
        { name: '복선.md', status: 'idle' },
        { name: '개요.md', status: 'updated', tag: '수정' },
      ],
      heading: '# 시계탑 편지 · 개요',
      staticLines: [{ type: 'normal', text: '  1막 · 비 갠 창가에서 책 속 편지를 발견.' }],
      typingLine: '+ 2막 · 구시가지에서 서명 주인 추적 (분기 2개 유지).',
      handoff: '개요.md · 2막 준비',
    },
    {
      num: '03',
      scene: '/images/nom/banners/nom-banner-007.png',
      quote: '헌책방 주인이 안경을 고쳐 쓰며 3년 전 시계공의 인장이라 알아봤다. 그는 항구로 옮겼다고 한다.',
      voiceLabel: '【장기 기억】',
      voice: '인물 관계를 그래프에 기록했다. 수십 턴 뒤에도 어긋나지 않는다.',
      agent: 'scribe',
      agentName: '기록 Agent',
      color: '#e9b65b',
      activeFile: '인물관계.md',
      files: [
        { name: '복선.md', status: 'idle' },
        { name: '개요.md', status: 'idle' },
        { name: '인물관계.md', status: 'created', tag: '+2' },
      ],
      heading: '# 인물 관계',
      staticLines: [{ type: 'add', text: '+ 헌책방 주인 → 시계공: 3년 전 인장 확인' }],
      typingLine: '+ 현재 위치: 항구 창고 구역으로 이전',
      handoff: '인물관계.md · +2 노드',
    },
    {
      num: '04',
      scene: '/images/nom/banners/nom-banner-016.png',
      quote: '옆문으로 돌아가지 않고, 등대 아래 불 켜진 나무 문을 곧장 두드렸다.',
      voiceLabel: '【분기 정리】',
      voice: '정문을 택했으니 예비 잠입 초안은 정리해 작업 공간을 비워둔다.',
      agent: 'planner',
      agentName: '기획 Agent',
      color: '#b69af7',
      activeFile: '예비초안.md',
      files: [
        { name: '복선.md', status: 'idle' },
        { name: '인물관계.md', status: 'idle' },
        { name: '예비초안.md', status: 'deleted', tag: '삭제' },
        { name: 'MEMORY.md', status: 'updated', tag: '수정' },
      ],
      heading: '# 예비 초안 (폐기)',
      staticLines: [{ type: 'del', text: '- 분기 B: 창고 옆 창문으로 잠입' }],
      typingLine: '→ 정문 방문으로 대체되어 작업 공간에서 제외.',
      handoff: '예비초안.md · 정리 완료',
    },
    {
      num: '05',
      scene: '/images/nom/banners/nom-banner-018.png',
      quote: '문이 열리자 시계공은 노므의 책을 한눈에 알아봤다. 「결국 자네 손에 닿았군.」',
      voiceLabel: '【복선 회수】',
      voice: '1막의 서명이 자연스럽게 맞물렸다. MEMORY.md 동기화 완료.',
      agent: 'narrative',
      agentName: '서사 Agent',
      color: '#57b9e8',
      activeFile: '복선.md',
      files: [
        { name: '복선.md', status: 'updated', tag: '회수' },
        { name: '인물관계.md', status: 'idle' },
        { name: 'MEMORY.md', status: 'updated', tag: '동기화' },
      ],
      heading: '# 복선 목록',
      staticLines: [{ type: 'add', text: '+ [회수됨] 익명 편지 → 항구 시계공이 보낸 것' }],
      typingLine: '+ MEMORY.md 동기화: 수문지 42쪽 편지 전달 완료',
      handoff: '이야기 기억 · 동기화 완료',
    },
  ],
}

export default function BackstageAgentStage({
  locale = 'zh-CN',
  active = false,
}: {
  locale?: SiteLocale
  active?: boolean
}) {
  const beats = beatsByLocale[locale]
  const reduced = useReducedMotion()
  const [beatIndex, setBeatIndex] = useState(0)
  const [prevScene, setPrevScene] = useState(0)
  const [ribbonReady, setRibbonReady] = useState(Boolean(reduced))
  const [paused, setPaused] = useState(false)
  const [typedChars, setTypedChars] = useState(0)
  const wipeTimeoutRef = useRef<number>(0)

  const current = beats[beatIndex]

  useEffect(() => () => window.clearTimeout(wipeTimeoutRef.current), [])

  // Zero-to-one entrance: prose sits alone briefly, then the backstage bookmark drops in.
  useEffect(() => {
    if (!active || reduced) {
      if (reduced) setRibbonReady(true)
      return
    }
    if (ribbonReady) return
    const t = window.setTimeout(() => setRibbonReady(true), 680)
    return () => window.clearTimeout(t)
  }, [active, reduced, ribbonReady])

  // Live typing for the active Markdown line
  useEffect(() => {
    if (!ribbonReady) return
    if (reduced) {
      setTypedChars(current.typingLine.length)
      return
    }
    setTypedChars(0)
    const id = window.setInterval(() => {
      setTypedChars((c) => {
        if (c + 2 >= current.typingLine.length) {
          window.clearInterval(id)
          return current.typingLine.length
        }
        return c + 2
      })
    }, 34)
    return () => window.clearInterval(id)
  }, [beatIndex, ribbonReady, reduced, current.typingLine])

  // Auto-advance beats while active and unpaused
  useEffect(() => {
    if (!active || paused || reduced || !ribbonReady) return
    const id = window.setInterval(() => {
      setBeatIndex((idx) => {
        const next = (idx + 1) % beats.length
        setPrevScene(idx)
        window.clearTimeout(wipeTimeoutRef.current)
        wipeTimeoutRef.current = window.setTimeout(() => setPrevScene(next), 700)
        return next
      })
    }, 5200)
    return () => window.clearInterval(id)
  }, [active, paused, reduced, ribbonReady, beats.length])

  const selectBeat = (next: number) => {
    if (next === beatIndex) return
    setPaused(true)
    setRibbonReady(true)
    setPrevScene(beatIndex)
    setBeatIndex(next)
    window.clearTimeout(wipeTimeoutRef.current)
    wipeTimeoutRef.current = window.setTimeout(() => setPrevScene(next), 700)
  }

  return (
    <div className="bs-stage" data-paused={paused ? 'true' : 'false'}>
      {/* Single-plane opaque hard-wipe scene backdrop: zero double-exposure ghosting */}
      <div className="bs-backdrop" aria-hidden="true">
        {beats.map((b, i) => {
          const state = i === beatIndex
            ? (prevScene !== beatIndex ? 'entering' : 'active')
            : (i === prevScene ? 'base' : 'idle')
          return (
            <div key={b.num} className="bs-scene" data-state={state}>
              <img src={b.scene} alt="" loading={i === 0 ? 'eager' : 'lazy'} />
            </div>
          )
        })}
      </div>

      {/* Left: Radical minimal open-air prose (no cluttered tabs/headings/paragraphs) */}
      <div className="bs-inner">
        <div className="bs-prose-col">
          <div className="bs-prose-block" key={current.num} aria-live="polite">
            <p className="bs-quote">{current.quote}</p>
            <p className="bs-voice">
              <strong style={{ color: current.color }}>{current.voiceLabel}</strong>
              {current.voice}
            </p>
          </div>

          <div className="bs-quiet-nav">
            <div className="bs-steps" role="tablist" aria-label="剧情节拍">
              {beats.map((b, i) => (
                <button
                  key={b.num}
                  type="button"
                  role="tab"
                  className="bs-step"
                  aria-selected={i === beatIndex}
                  data-active={i === beatIndex ? 'true' : 'false'}
                  onClick={() => selectBeat(i)}
                >
                  {b.num}
                </button>
              ))}
            </div>
            <button
              type="button"
              className="bs-pause"
              onClick={() => setPaused((v) => !v)}
            >
              {paused ? (locale === 'zh-CN' ? '继续' : 'Play') : (locale === 'zh-CN' ? '暂停' : 'Pause')}
            </button>
          </div>
        </div>
      </div>

      {/* Right: Vertical Bookmark Ribbon that drops in from zero, with unclipped 3D file slips */}
      <aside
        className="bs-ribbon"
        data-ready={ribbonReady ? 'true' : 'false'}
        aria-label={locale === 'zh-CN' ? '幕后 Agent 工作带' : 'Backstage Agent Ribbon'}
      >
        <div className="bs-slips">
          {current.files.map((f, idx) => (
            <div
              key={f.name}
              className="bs-slip"
              style={{ transitionDelay: `${140 + idx * 70}ms` }}
              data-active={f.name === current.activeFile ? 'true' : 'false'}
              data-status={f.status}
            >
              <span>{f.name}</span>
              {f.tag && <span className="bs-slip__tag">{f.tag}</span>}
            </div>
          ))}
        </div>

        <div className="bs-ribbon__sheet">
          <div className="bs-ribbon__head">
            <span className="bs-ribbon__path">{current.activeFile}</span>
            <span className="bs-ribbon__agent" style={{ color: current.color }}>
              <i className="bs-ribbon__dot" />
              {current.agentName}
            </span>
          </div>

          <div className="bs-diff">
            <div className="bs-diff__line bs-diff__line--heading">{current.heading}</div>
            {current.staticLines.map((line, idx) => (
              <div key={idx} className={`bs-diff__line bs-diff__line--${line.type}`}>
                {line.text}
              </div>
            ))}
            <div className="bs-diff__line bs-diff__line--add">
              <span>{current.typingLine.slice(0, typedChars)}</span>
              <span className="bs-cursor" style={{ ['--cursor-color' as string]: current.color }}>
                <i className="bs-cursor__caret" />
              </span>
            </div>
          </div>

          <div className="bs-handoff">{current.handoff}</div>
        </div>
      </aside>
    </div>
  )
}
