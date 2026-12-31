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
      scene: '/images/nom/banners/nom-banner-004.webp',
      quote: '「这页夹着一张没落款的浮空城草图。」她在书桌台灯下合起手记，先把线索折进书页里。',
      voiceLabel: '【归档回声】',
      voice: '草图上的笔触已经记入伏笔表，等你们走进画室或再翻手记时，它会自动浮出来。',
      agent: 'narrative',
      agentName: '叙事 Agent',
      color: '#57b9e8',
      activeFile: '伏笔.md',
      files: [{ name: '伏笔.md', status: 'created', tag: '+1' }],
      heading: '# 伏笔清单',
      staticLines: [{ type: 'add', text: '+ [未回收] 书桌手记第 42 页的浮空城匿名草图' }],
      typingLine: '+ 触发条件：拜访旧城画室，或比对远山实景',
      handoff: '伏笔.md · 1 条待回收',
    },
    {
      num: '02',
      scene: '/images/nom/banners/nom-banner-003.webp',
      quote: '午后的画室里画架林立，石膏像落满阳光。你们翻出同款炭笔底稿，确认了画师留下的山坡坐标。',
      voiceLabel: '【结构直觉】',
      voice: '路线定型了。趁正文还在画室里翻找画稿，先把第二幕的节点排好，不抢你的画面。',
      agent: 'planner',
      agentName: '策划 Agent',
      color: '#b69af7',
      activeFile: '章节大纲.md',
      files: [
        { name: '伏笔.md', status: 'idle' },
        { name: '章节大纲.md', status: 'updated', tag: '改' },
      ],
      heading: '# 浮空城草图 · 章节大纲',
      staticLines: [{ type: 'normal', text: '  第一幕 · 在图书馆木桌上发现夹页草图。' }],
      typingLine: '+ 第二幕 · 从画室追出坐标，登高望城并前往港口会合。',
      handoff: '章节大纲.md · 第二幕就绪',
    },
    {
      num: '03',
      scene: '/images/nom/banners/nom-banner-012.webp',
      quote: '顺着山坡走到崖边，远方云海里真的浮着那座城堡。画室留的字条说，绘图师此刻正在码头等人。',
      voiceLabel: '【长期记忆】',
      voice: '地标与人物去向已写入关系图谱，过三十轮也不会把画师和城址记串。',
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
      staticLines: [{ type: 'add', text: '+ 旧城画室 → 绘图师：认出浮空城炭笔底稿' }],
      typingLine: '+ 当前去向：绘图师正在蔚蓝港口栈桥核对航图',
      handoff: '人物关系.md · +2 节点',
    },
    {
      num: '04',
      scene: '/images/nom/banners/nom-banner-009.webp',
      quote: '你们没有绕去仓库后巷探听，而是摊开地图与手记，直接在海风里的港口栈桥边和对方碰了头。',
      voiceLabel: '【剪枝判断】',
      voice: '既然在码头正面会合，先前备用的绕路分支就不必占空间了。清理干净，工作区保持利落。',
      agent: 'planner',
      agentName: '策划 Agent',
      color: '#b69af7',
      activeFile: '备选分支.md',
      files: [
        { name: '伏笔.md', status: 'idle' },
        { name: '人物关系.md', status: 'idle' },
        { name: '备选分支.md', status: 'deleted', tag: '删' },
        { name: 'MEMORY.md', status: 'updated', tag: '改' },
      ],
      heading: '# 备选分支（已废弃）',
      staticLines: [{ type: 'del', text: '- 备选线 B：避开码头人群，从仓库后巷暗中打探' }],
      typingLine: '→ 已由主线「栈桥正面会合」替代，移出活跃工作区。',
      handoff: '备选分支.md · 已移除',
    },
    {
      num: '05',
      scene: '/images/nom/banners/nom-banner-020.webp',
      quote: '夜色降临后，你们在暖黄灯火的木质小馆里补完最后一页手记，第一幕留下的草图终于严丝合缝。',
      voiceLabel: '【闭环回收】',
      voice: '第一幕埋下的草图伏笔在此刻自然扣上。伏笔标记为已回收，正文里无需任何生硬提示。',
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
      staticLines: [{ type: 'add', text: '+ [已回收] 浮空城匿名草图 → 港口绘图师亲手补全航线' }],
      typingLine: '+ 写入 MEMORY.md：手记第 42 页线索完成闭环',
      handoff: '剧情记忆 · 全部同步',
    },
  ],
  en: [
    {
      num: '01',
      scene: '/images/nom/banners/nom-banner-004.webp',
      quote: '“There’s an unsigned sketch of a floating citadel tucked in here.” She folds the clue into her notebook beneath the library lamp.',
      voiceLabel: '[Archive Echo]',
      voice: 'She closed the page lightly—yet the charcoal sketch is already logged for when you reach the studio.',
      agent: 'narrative',
      agentName: 'Narrative Agent',
      color: '#57b9e8',
      activeFile: 'foreshadow.md',
      files: [{ name: 'foreshadow.md', status: 'created', tag: '+1' }],
      heading: '# Foreshadowing',
      staticLines: [{ type: 'add', text: '+ [Open] Unsigned floating-citadel sketch (Almanac p.42)' }],
      typingLine: '+ Trigger: Visiting the sunlit studio or checking the ridge view',
      handoff: 'foreshadow.md · 1 open thread',
    },
    {
      num: '02',
      scene: '/images/nom/banners/nom-banner-003.webp',
      quote: 'Afternoon light fills the easel-lined studio. Among the plaster busts you find a matching draft with hill coordinates.',
      voiceLabel: '[Plot Sense]',
      voice: 'Route locked. Sketching Act II nodes off-stage while you inspect the canvases.',
      agent: 'planner',
      agentName: 'Planner Agent',
      color: '#b69af7',
      activeFile: 'outline.md',
      files: [
        { name: 'foreshadow.md', status: 'idle' },
        { name: 'outline.md', status: 'updated', tag: 'edit' },
      ],
      heading: '# Citadel Sketch · Outline',
      staticLines: [{ type: 'normal', text: '  Act I · Sketch discovered at the wooden library desk.' }],
      typingLine: '+ Act II · Trace the draftsman from studio to ridge and harbor.',
      handoff: 'outline.md · Act II ready',
    },
    {
      num: '03',
      scene: '/images/nom/banners/nom-banner-012.webp',
      quote: 'From the mountain overlook, the distant castle really does hang above the mist. The studio note points down to the pier.',
      voiceLabel: '[Long Memory]',
      voice: 'Landmark and draftsman link recorded so names and locations stay consistent thirty turns later.',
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
      staticLines: [{ type: 'add', text: '+ Art Studio → Draftsman: matched the charcoal citadel study' }],
      typingLine: '+ Current location: Waiting on the blue harbor pier with sea charts',
      handoff: 'relations.md · +2 nodes',
    },
    {
      num: '04',
      scene: '/images/nom/banners/nom-banner-009.webp',
      quote: 'Skipping the back-alley detour, you spread the map right on the breezy harbor pier and meet face to face.',
      voiceLabel: '[Branch Prune]',
      voice: 'Direct pier meeting chosen. Removing the unused back-alley draft to keep the workspace clean.',
      agent: 'planner',
      agentName: 'Planner Agent',
      color: '#b69af7',
      activeFile: 'alt-branch.md',
      files: [
        { name: 'foreshadow.md', status: 'idle' },
        { name: 'relations.md', status: 'idle' },
        { name: 'alt-branch.md', status: 'deleted', tag: 'del' },
        { name: 'MEMORY.md', status: 'updated', tag: 'edit' },
      ],
      heading: '# Alt Branch (Pruned)',
      staticLines: [{ type: 'del', text: '- Branch B: Slip behind the warehouse alleys to eavesdrop' }],
      typingLine: '→ Superseded by meeting openly at the pier; removed from workspace.',
      handoff: 'alt-branch.md · pruned',
    },
    {
      num: '05',
      scene: '/images/nom/banners/nom-banner-020.webp',
      quote: 'After dusk, under the warm lamps of a wooden bistro, you finish the last journal entry and close the sketch’s trail.',
      voiceLabel: '[Payoff Closed]',
      voice: 'The Act I sketch lands naturally without a single pop-up. Marked resolved in memory.',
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
      staticLines: [{ type: 'add', text: '+ [Resolved] Citadel sketch → route completed with the harbor draftsman' }],
      typingLine: '+ Synced to MEMORY.md: Almanac p.42 trail closed',
      handoff: 'Story memory · synced',
    },
  ],
  ja: [
    {
      num: '01',
      scene: '/images/nom/banners/nom-banner-004.webp',
      quote: '「署名の無い浮遊城のスケッチが挟まってる。」図書室の机で彼女は手記を閉じ、手がかりを胸にしまった。',
      voiceLabel: '【記録の残響】',
      voice: '静かに本を閉じただけ。でもそのスケッチは伏線リストに刻まれた。',
      agent: 'narrative',
      agentName: '叙事 Agent',
      color: '#57b9e8',
      activeFile: '伏線.md',
      files: [{ name: '伏線.md', status: 'created', tag: '+1' }],
      heading: '# 伏線リスト',
      staticLines: [{ type: 'add', text: '+ [未回収] 手記 42 頁に挟まれた浮遊城のスケッチ' }],
      typingLine: '+ 条件：旧市街のアトリエを訪れる、または高台から照合する',
      handoff: '伏線.md · 未回収 1 件',
    },
    {
      num: '02',
      scene: '/images/nom/banners/nom-banner-003.webp',
      quote: '陽の差すアトリエにはイーゼルと石膏像が並ぶ。同じ木炭の下絵から、高台の座標が見つかった。',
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
      heading: '# 浮遊城のスケッチ · 章構成',
      staticLines: [{ type: 'normal', text: '  第一幕 · 図書室の机で挟み込みのスケッチを発見。' }],
      typingLine: '+ 第二幕 · アトリエから高台、そして港の桟橋へ辿る。',
      handoff: '章構成.md · 第二幕準備完了',
    },
    {
      num: '03',
      scene: '/images/nom/banners/nom-banner-012.webp',
      quote: '山の見晴らし台に立つと、遠い雲海の中に本当に城が浮かんでいた。メモには描き手が港にいるとある。',
      voiceLabel: '【長期記憶】',
      voice: '地名と人物のつながりを記録。何十ターン後でも食い違わない。',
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
      staticLines: [{ type: 'add', text: '+ アトリエ → 地図描き：浮遊城の木炭下絵を照合' }],
      typingLine: '+ 現在地：青い港の桟橋で海図を広げている',
      handoff: '人物関係.md · +2 ノード',
    },
    {
      num: '04',
      scene: '/images/nom/banners/nom-banner-009.webp',
      quote: '倉庫の裏路地へ回らず、海風の吹く港の桟橋で地図を広げ、正面から合流した。',
      voiceLabel: '【分岐整理】',
      voice: '桟橋で正面合流するなら裏道案は不要。作業領域を軽く保つ。',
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
      staticLines: [{ type: 'del', text: '- ルート B：倉庫裏から様子をうかがう' }],
      typingLine: '→ 桟橋での正面合流に統合し、作業ファイルから除外。',
      handoff: '別案.md · 整理済み',
    },
    {
      num: '05',
      scene: '/images/nom/banners/nom-banner-020.webp',
      quote: '日が暮れてから暖かい灯りの木造ビストロで最後の記録を書き終え、第一幕のスケッチがつながった。',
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
      staticLines: [{ type: 'add', text: '+ [回収済] 浮遊城のスケッチ → 港の地図描きと航路を補完' }],
      typingLine: '+ MEMORY.md へ同期：手記 42 頁の調査が完了',
      handoff: '物語記憶 · 同期済み',
    },
  ],
  ko: [
    {
      num: '01',
      scene: '/images/nom/banners/nom-banner-004.webp',
      quote: '「서명 없는 부유성 스케치가 끼워져 있어요.」 도서관 책상 불빛 아래 그녀는 단서를 수첩에 접어 넣었다.',
      voiceLabel: '【기록의 잔향】',
      voice: '가볍게 책을 덮었을 뿐이지만, 스케치 단서는 이미 복선 목록에 기록됐다.',
      agent: 'narrative',
      agentName: '서사 Agent',
      color: '#57b9e8',
      activeFile: '복선.md',
      files: [{ name: '복선.md', status: 'created', tag: '+1' }],
      heading: '# 복선 목록',
      staticLines: [{ type: 'add', text: '+ [미회수] 수첩 42쪽의 부유성 익명 스케치' }],
      typingLine: '+ 조건: 구시가지 화실 방문 또는 언덕 전망과 대조',
      handoff: '복선.md · 미회수 1건',
    },
    {
      num: '02',
      scene: '/images/nom/banners/nom-banner-003.webp',
      quote: '햇살이 드는 화실엔 이젤과 석고상이 놓여 있다. 같은 목탄 밑그림에서 언덕 좌표를 찾아냈다.',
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
      heading: '# 부유성 스케치 · 개요',
      staticLines: [{ type: 'normal', text: '  1막 · 도서관 책상에서 끼워진 스케치 발견.' }],
      typingLine: '+ 2막 · 화실에서 좌표를 찾아 언덕과 항구 부두로 이동.',
      handoff: '개요.md · 2막 준비',
    },
    {
      num: '03',
      scene: '/images/nom/banners/nom-banner-012.webp',
      quote: '산 전망대에 오르자 먼 구름 너머로 그 성이 실제로 떠 있었다. 화실 쪽지엔 작가가 항구에 있다고 적혀 있다.',
      voiceLabel: '【장기 기억】',
      voice: '장소와 인물 관계를 그래프에 기록했다. 수십 턴 뒤에도 어긋나지 않는다.',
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
      staticLines: [{ type: 'add', text: '+ 화실 → 제도사: 부유성 목탄 밑그림 일치 확인' }],
      typingLine: '+ 현재 위치: 푸른 항구 부두에서 지도를 대조 중',
      handoff: '인물관계.md · +2 노드',
    },
    {
      num: '04',
      scene: '/images/nom/banners/nom-banner-009.webp',
      quote: '창고 뒷골목으로 우회하지 않고, 바닷바람 부는 항구 부두에서 지도를 펼치며 정면으로 합류했다.',
      voiceLabel: '【분기 정리】',
      voice: '부두 정면 합류를 택했으니 예비 우회 초안은 정리해 작업 공간을 비워둔다.',
      agent: 'planner',
      agentName: '기획 Agent',
      color: '#b69af7',
      activeFile: '예비분기.md',
      files: [
        { name: '복선.md', status: 'idle' },
        { name: '인물관계.md', status: 'idle' },
        { name: '예비분기.md', status: 'deleted', tag: '삭제' },
        { name: 'MEMORY.md', status: 'updated', tag: '수정' },
      ],
      heading: '# 예비 분기 (폐기)',
      staticLines: [{ type: 'del', text: '- 분기 B: 창고 뒷골목으로 돌아 몰래 정찰' }],
      typingLine: '→ 부두 정면 합류로 대체되어 작업 공간에서 제외.',
      handoff: '예비분기.md · 정리 완료',
    },
    {
      num: '05',
      scene: '/images/nom/banners/nom-banner-020.webp',
      quote: '밤이 내린 뒤 따뜻한 조명의 나무 선술집에서 마지막 기록을 적으며 1막 스케치의 실마리를 닫았다.',
      voiceLabel: '【복선 회수】',
      voice: '1막의 스케치가 자연스럽게 맞물렸다. MEMORY.md 동기화 완료.',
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
      staticLines: [{ type: 'add', text: '+ [회수됨] 부유성 스케치 → 항구 제도사와 항로 완성' }],
      typingLine: '+ MEMORY.md 동기화: 수첩 42쪽 단서 정리 완료',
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
