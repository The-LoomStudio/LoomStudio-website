import { useEffect, useRef, useState } from 'react'
import type { SiteLocale } from '../../lib/i18n'
import type { DisplayImage } from '../../lib/site-images'
import { calc2d6Chance, formatBonus, formatRollHeader, getModifierSum, roll2d6Check, type DiceCheckSpec } from '../../lib/dice-check'
import WeatherBackdrop, { type Weather } from '../story-demo/WeatherBackdrop'
import './disco-stage.css'

type BranchKey = 'clocktower' | 'rain' | 'train' | 'idle'
type ReadingTheme = 'night' | 'paper' | 'tide'

type TapeEntry = {
  id: string
  kind: 'narration' | 'dialogue' | 'agent' | 'player' | 'card'
  speaker?: string
  skill?: string
  checkOutcome?: 'pass' | 'fail'
  text: string
  cardMeta?: { title: string; date: string; location: string }
  past?: boolean
}

type BranchCopy = {
  name: string
  sceneTitle: string
  sceneImg: string
  portraitImg: string
  choiceLabel: string
  playerLine: string
  agentSkill: string
  agentLine: string
  nomReply: string
  loreName: string
  loreTokens: string
  lorePct: string
  check?: DiceCheckSpec
}

type StageLocaleCopy = {
  initialSceneTitle: string
  speakerName: string
  traceOpen: string
  traceClose: string
  cardBtn: string
  cardTitle: string
  cardDate: string
  cardLocation: string
  cardBody: string
  weatherLabels: Record<Weather, string>
  themeLabels: Record<ReadingTheme, string>
  rewind: string
  statusAuto: string
  statusReady: string
  statusBranchPrefix: string
  traceSkeleton: string
  traceLoreIdle: string
  traceMemory: string
  traceHistory: string
  opening: Array<Omit<TapeEntry, 'id' | 'past'>>
  branches: Record<BranchKey, BranchCopy>
}

const INITIAL_SCENE_IMG = '/images/nom/banners/nom-banner-005.webp'

const STAGE_COPY: Record<SiteLocale, StageLocaleCopy> = {
  'zh-CN': {
    initialSceneTitle: '高楼窗边 · 第 14 轮',
    speakerName: '诺姆',
    traceOpen: 'Trace',
    traceClose: '收起 Trace',
    cardBtn: '手记卡片',
    cardTitle: '手记 · 城市上空',
    cardDate: '10月14日 · 15:20',
    cardLocation: '高层落地窗观景台',
    cardBody: '自定义扩展渲染：故事里的书信、手记、地图都能直接以原生组件排进对话流，不破坏阅读节奏。',
    weatherLabels: { illustration: '原画', clear: '晴', sunset: '日落', rain: '雨' },
    themeLabels: { night: '暗夜', paper: '纸页', tide: '潮汐' },
    rewind: '回溯分叉 ↺',
    statusAuto: '第 14 轮 · 正在展开',
    statusReady: '第 14 轮 · 轮到你了',
    statusBranchPrefix: '第 15 轮 · ',
    traceSkeleton: '预设骨架',
    traceLoreIdle: '白灯世界书（按需待命）',
    traceMemory: 'MEMORY.md 与伏笔',
    traceHistory: '对话历史',
    opening: [
      {
        kind: 'narration',
        text: '午后的阳光斜斜穿过整面落地窗。她一手抱着书，一手轻轻贴在玻璃上，回头看你。',
      },
      {
        kind: 'dialogue',
        speaker: '诺姆',
        text: '「刚才那章刚好读完。楼下整座城都摊在眼前了——接下来想去哪边转转？」',
      },
      {
        kind: 'agent',
        skill: '【归档回声 · 检定通过】',
        text: '一百二十八份世界书档案在抽屉里静静待命。别把它们全倒进正文——等你选好去处，再抽出真正用得上的那一页就够了。',
      },
      {
        kind: 'agent',
        skill: '【分叉直觉】',
        text: '选错也没关系。时间线不过是纸上的一道折痕，随时可以零拷贝摊平重来。',
      },
    ],
    branches: {
      clocktower: {
        name: '日落天台线',
        sceneTitle: '天台铁网边 · 第 15 轮',
        sceneImg: '/images/nom/banners/nom-banner-018.webp',
        portraitImg: '/images/nom/illustrations/nom-illustration-004.webp',
        choiceLabel: '「趁天还没暗，去天台看场日落、吹吹风吧。」',
        playerLine: '「趁天还没暗，去天台看场日落、吹吹风吧。」',
        agentSkill: '【归档回声 · 命中 #04 日落天台】',
        agentLine: '只抽出了「高楼天台」与「晚风手记」两份档案，其余 126 条继续安静躺在抽屉里，正文没有被多余设定打断。',
        nomReply: '「好呀。傍晚天台的风有点大，我得按紧贝雷帽——你看，整片街区的灯正好一盏盏亮起来了。」',
        loreName: '白灯世界书 · 日落天台 #04',
        loreTokens: '680 tok',
        lorePct: '30%',
      },
      rain: {
        name: '雨中路口线',
        sceneTitle: '雨幕斑马线 · 第 15 轮',
        sceneImg: '/images/nom/banners/nom-banner-008.webp',
        portraitImg: '/images/nom/illustrations/nom-illustration-005.webp',
        choiceLabel: '「外面起雨了，撑上透明伞去街口走走。」',
        playerLine: '「外面起雨了，撑上透明伞去街口走走。」',
        agentSkill: '【语义直觉 · 命中 #12 雨中路口】',
        agentLine: '雨点敲在透明伞面上，车灯在湿漉漉的斑马线上晕开。幕后已经把这一幕记进 MEMORY.md，不用往屏幕上贴好感数值条。',
        nomReply: '「伞够大，靠过来一点别淋湿了。下雨时的路口虽然吵，但车灯倒映在地面上还挺好看的。」',
        loreName: '白灯世界书 · 雨中路口 #12',
        loreTokens: '640 tok',
        lorePct: '28%',
      },
      train: {
        name: '星夜列车线',
        sceneTitle: '星夜列车 · 第 15 轮',
        sceneImg: '/images/nom/banners/nom-banner-016.webp',
        portraitImg: '/images/nom/illustrations/nom-illustration-001.webp',
        choiceLabel: '「坐那班复古夜车，去看窗外的银河与灯火。」',
        playerLine: '「坐那班复古夜车，去看窗外的银河与灯火。」',
        agentSkill: '【分叉直觉 · 命中 #27 星夜列车】',
        agentLine: '桌上的黄铜提灯亮起，一条全新的零拷贝分支从这里长了出来。原来的窗边线完好留在原地，你想回头时随时都在。',
        nomReply: '「绿丝绒座椅刚好空着。等列车驶过河谷，整片银河和城市灯火都会铺在车窗外面。」',
        loreName: '白灯世界书 · 星夜列车 #27',
        loreTokens: '720 tok',
        lorePct: '33%',
      },
      idle: {
        name: '原地发呆线',
        sceneTitle: '高楼窗边 · 第 15 轮',
        sceneImg: '/images/nom/banners/nom-banner-005.webp',
        portraitImg: '/images/nom/expressions/nom-expression-008.webp',
        choiceLabel: '「算了，哪也不去，就贴在落地窗边数楼下的车吧。」',
        playerLine: '「算了，哪也不去，就贴在落地窗边数楼下的车吧。」',
        agentSkill: '【摸鱼直觉】',
        agentLine: '幕后 Agent 把刚抽出来的三张路线图又默默塞回了抽屉。128 条世界书一条没用上，这轮省了 680 Token。',
        nomReply: '「行啊，省得折腾。那你数红车我数白车，输的人负责去给台灯旁边那杯茶续水。」',
        loreName: '白灯世界书 · 这轮偷懒未检索',
        loreTokens: '0 tok',
        lorePct: '4%',
        check: {
          trait: '摸鱼直觉',
          difficultyLabel: '中等',
          target: 8,
          modifiers: [
            { label: '午后落地窗边晒着刚好犯困', value: 1 },
            { label: '沙发旁边就有现成台灯和书', value: 1 },
            { label: '诺姆其实挺想出去透口气', value: -1 },
          ],
          failAgentLine: '你刚准备数楼下的车流，结果高架桥一路畅通，连着十秒一辆红车都没经过。',
          failReply: '「哈哈，一辆红车都没等到，这把算你摸鱼失败。走吧，至少去楼下买杯冰美式再上来！」',
        },
      },
    },
  },
  en: {
    initialSceneTitle: 'Old Window · Turn 14',
    speakerName: 'Nom',
    traceOpen: 'Trace',
    traceClose: 'Hide Trace',
    cardBtn: 'Note Card',
    cardTitle: 'Field Note · After Rain',
    cardDate: 'Oct 14 · 21:40',
    cardLocation: 'Harbor Bookshop, 2F',
    cardBody: 'Custom extension rendering: letters, notes, and maps render natively inside the dialogue stream without breaking pacing.',
    weatherLabels: { illustration: 'Art', clear: 'Clear', sunset: 'Sunset', rain: 'Rain' },
    themeLabels: { night: 'Night', paper: 'Paper', tide: 'Tide' },
    rewind: 'Rewind branch ↺',
    statusAuto: 'Turn 14 · Playing',
    statusReady: 'Turn 14 · Your move',
    statusBranchPrefix: 'Turn 15 · ',
    traceSkeleton: 'Preset skeleton',
    traceLoreIdle: 'Archive lore (standby)',
    traceMemory: 'MEMORY.md & clues',
    traceHistory: 'Dialogue history',
    opening: [
      { kind: 'narration', text: 'The rain just stopped outside. She nudges the open book toward the edge of the desk and looks up.' },
      { kind: 'dialogue', speaker: 'Nom', text: '"I just reached the good part. The cobblestones are still damp—where do you want to head tonight?"' },
      { kind: 'agent', skill: '[ARCHIVE ECHO · SUCCESS]', text: 'One hundred and twenty-eight lore entries rustle quietly in the drawer. Wait for the move, then pull only the single page that matters.' },
      { kind: 'agent', skill: '[BRANCH INSTINCT]', text: 'Even a wrong turn is harmless here. A timeline is just a crease in the paper; you can unfold it zero-copy anytime.' },
    ],
    branches: {
      clocktower: {
        name: 'Clocktower',
        sceneTitle: 'Old Overlook · Turn 15',
        sceneImg: '/images/nom/banners/nom-banner-018.webp',
        portraitImg: '/images/nom/illustrations/nom-illustration-004.webp',
        choiceLabel: '"Let’s walk up to the old clocktower and catch the evening breeze."',
        playerLine: '"Let’s walk up to the old clocktower and catch the evening breeze."',
        agentSkill: '[ARCHIVE ECHO · HIT #04 CLOCKTOWER]',
        agentLine: 'Pulled only #04 Old Clocktower and #19 Watchmaker Notes. The other 126 entries stay silent off-stage.',
        nomReply: '"Sounds good. The steps are quiet at this hour—you can watch the whole harbor light up from there."',
        loreName: 'Archive Lore · Clocktower #04',
        loreTokens: '680 tok',
        lorePct: '30%',
      },
      rain: {
        name: 'Rainy Street',
        sceneTitle: 'Rainy Street · Turn 15',
        sceneImg: '/images/nom/banners/nom-banner-008.webp',
        portraitImg: '/images/nom/illustrations/nom-illustration-005.webp',
        choiceLabel: '"Let’s step straight out into the street while the lamps are warming up."',
        playerLine: '"Let’s step straight out into the street while the lamps are warming up."',
        agentSkill: '[SEMANTIC INTUITION · HIT #12 RAINY STREET]',
        agentLine: 'She tilts the clear umbrella half a step closer. Logged quietly to MEMORY.md—no cluttered affection bars over the story.',
        nomReply: '"There’s plenty of room under here. This street always looks best right after the rain clears."',
        loreName: 'Archive Lore · Rainy Street #12',
        loreTokens: '640 tok',
        lorePct: '28%',
      },
      train: {
        name: 'Night Train',
        sceneTitle: 'Night Train · Turn 15',
        sceneImg: '/images/nom/banners/nom-banner-016.webp',
        portraitImg: '/images/nom/illustrations/nom-illustration-001.webp',
        choiceLabel: '"Let’s catch the night train and see where the next stop leads."',
        playerLine: '"Let’s catch the night train and see where the next stop leads."',
        agentSkill: '[BRANCH INSTINCT · HIT #27 NIGHT TRAIN]',
        agentLine: 'The doors slide shut and a zero-copy branch splits cleanly. The original window scene stays untouched whenever you want to return.',
        nomReply: '"Just in time. Take the window seat—once we pull out, the whole old town drifts past like a ribbon of lights."',
        loreName: 'Archive Lore · Night Train #27',
        loreTokens: '720 tok',
        lorePct: '33%',
      },
      idle: {
        name: 'Raindrop Counting',
        sceneTitle: 'Old Window · Turn 15',
        sceneImg: '/images/nom/banners/nom-banner-005.webp',
        portraitImg: '/images/nom/expressions/nom-expression-008.webp',
        choiceLabel: '"Actually, let’s stay right here and count raindrops on the glass."',
        playerLine: '"Actually, let’s stay right here and count raindrops on the glass."',
        agentSkill: '[IDLE INSTINCT]',
        agentLine: 'The background agent quietly tucks three city maps back into the drawer. Zero lore entries pulled—680 tokens saved tonight.',
        nomReply: '"Fair enough, saves our shoes. I’ll put the kettle back on while you pick which raindrop wins the race."',
        loreName: 'Archive Lore · Taking the night off',
        loreTokens: '0 tok',
        lorePct: '4%',
        check: {
          trait: 'Idle Instinct',
          difficultyLabel: 'Medium',
          target: 8,
          modifiers: [
            { label: 'Cobblestones are still damp', value: 1 },
            { label: 'Half a pot of tea left', value: 1 },
            { label: 'Nom wants fresh air', value: -1 },
          ],
          failAgentLine: 'The clouds part right as you settle in. Not a single raindrop remains on the pane.',
          failReply: '"Not a single drop left to count. Come on, at least walk to the corner for a warm drink!"',
        },
      },
    },
  },
  ja: {
    initialSceneTitle: '旧市街の窓辺 · 第 14 ターン',
    speakerName: 'ノム',
    traceOpen: 'Trace',
    traceClose: 'Trace を閉じる',
    cardBtn: '手記カード',
    cardTitle: '手記 · 雨上がりの旧市街',
    cardDate: '10月14日 · 21:40',
    cardLocation: '港の書店 二階窓辺',
    cardBody: '拡張レンダリング例：手紙や手記を物語の流れそのままにネイティブ表示できます。',
    weatherLabels: { illustration: '原画', clear: '晴れ', sunset: '日没', rain: '雨' },
    themeLabels: { night: '暗夜', paper: '紙面', tide: '潮汐' },
    rewind: '分岐を戻す ↺',
    statusAuto: '第 14 ターン · 再生中',
    statusReady: '第 14 ターン · 選択してください',
    statusBranchPrefix: '第 15 ターン · ',
    traceSkeleton: 'プリセット骨格',
    traceLoreIdle: 'アーカイブ設定（待機中）',
    traceMemory: 'MEMORY.md と伏線',
    traceHistory: '会話履歴',
    opening: [
      { kind: 'narration', text: '窓の外の雨が上がった。彼女は開きかけの本を少し脇へ寄せ、こちらを見上げる。' },
      { kind: 'dialogue', speaker: 'ノム', text: '「ちょうど面白いところだったんだ。石畳もまだ濡れてるし、今夜はどっちへ行こうか？」' },
      { kind: 'agent', skill: '【アーカイブの残響 · 成功】', text: '百二十八件の設定が引き出しの奥で静かに眠っている。次の一手が決まってから、必要な一枚だけを取り出せばいい。' },
      { kind: 'agent', skill: '【分岐の直感】', text: '迷っても構わない。タイムラインは紙の折り目のようなもので、いつでもゼロコピーで元に戻せる。' },
    ],
    branches: {
      clocktower: {
        name: '旧市街の時計塔',
        sceneTitle: '旧市街の高台 · 第 15 ターン',
        sceneImg: '/images/nom/banners/nom-banner-018.webp',
        portraitImg: '/images/nom/illustrations/nom-illustration-004.webp',
        choiceLabel: '「旧市街の時計塔まで歩いて、夜風に当たろう。」',
        playerLine: '「旧市街の時計塔まで歩いて、夜風に当たろう。」',
        agentSkill: '【アーカイブの残響 · ヒット #04 時計塔】',
        agentLine: '「旧市街の時計塔」だけを読み込み、残り 126 件は裏方で静かに待機。本文の流れを邪魔しない。',
        nomReply: '「いいね。この時間なら階段も静かだし、港に明かりが灯るところがきれいに見えるよ。」',
        loreName: 'アーカイブ設定 · 時計塔 #04',
        loreTokens: '680 tok',
        lorePct: '30%',
      },
      rain: {
        name: '雨上がりの通り',
        sceneTitle: '雨上がりの通り · 第 15 ターン',
        sceneImg: '/images/nom/banners/nom-banner-008.webp',
        portraitImg: '/images/nom/illustrations/nom-illustration-005.webp',
        choiceLabel: '「街灯が点き始めたし、そのまま通りへ出よう。」',
        playerLine: '「街灯が点き始めたし、そのまま通りへ出よう。」',
        agentSkill: '【文脈の直感 · ヒット #12 雨上がりの通り】',
        agentLine: '透明な傘を傾けた瞬間、距離が少し縮まる。数値バーを本文に貼る代わりに、MEMORY.md へ静かに書き留めた。',
        nomReply: '「傘は大きいから、もう少しこっちへおいで。雨上がりのこの通りが一番好きなんだ。」',
        loreName: 'アーカイブ設定 · 雨の通り #12',
        loreTokens: '640 tok',
        lorePct: '28%',
      },
      train: {
        name: '夜行列車',
        sceneTitle: '夜行列車 · 第 15 ターン',
        sceneImg: '/images/nom/banners/nom-banner-016.webp',
        portraitImg: '/images/nom/illustrations/nom-illustration-001.webp',
        choiceLabel: '「この夜行列車に乗って、次の駅まで行ってみよう。」',
        playerLine: '「この夜行列車に乗って、次の駅まで行ってみよう。」',
        agentSkill: '【分岐の直感 · ヒット #27 夜行列車】',
        agentLine: 'ドアが閉まり、新しい分岐がゼロコピーで枝分かれした。元の窓辺の記録もそのまま残っている。',
        nomReply: '「ぎりぎり間に合ったね。窓側の席をどうぞ。動き出したら街の明かりが流れていくよ。」',
        loreName: 'アーカイブ設定 · 夜行列車 #27',
        loreTokens: '720 tok',
        lorePct: '33%',
      },
      idle: {
        name: '雨粒を数える線',
        sceneTitle: '旧市街の窓辺 · 第 15 ターン',
        sceneImg: '/images/nom/banners/nom-banner-005.webp',
        portraitImg: '/images/nom/expressions/nom-expression-008.webp',
        choiceLabel: '「やっぱり今夜はどこにも行かず、窓の雨粒を数えていよう。」',
        playerLine: '「やっぱり今夜はどこにも行かず、窓の雨粒を数えていよう。」',
        agentSkill: '【ひと休み直感】',
        agentLine: '裏方のエージェントは取り出した地図をそっと引き出しへ戻した。今夜は 680 トークンの節約になった。',
        nomReply: '「それもいいね、靴も濡れないし。お茶を淹れ直すから、どの雨粒が一番先に落ちるか見張ってて。」',
        loreName: 'アーカイブ設定 · 今夜はお休み',
        loreTokens: '0 tok',
        lorePct: '4%',
        check: {
          trait: 'ひと休み直感',
          difficultyLabel: '標準',
          target: 8,
          modifiers: [
            { label: '石畳がまだ濡れている', value: 1 },
            { label: 'お茶が少し残っている', value: 1 },
            { label: 'ノムは外に出たそう', value: -1 },
          ],
          failAgentLine: '数え始めた途端に雲が切れ、窓の雫もすっかり乾いてしまった。',
          failReply: '「もう一滴も残ってないよ。ほら、角の店まで温かい飲み物だけでも買いに行こう！」',
        },
      },
    },
  },
  ko: {
    initialSceneTitle: '구시가지 창가 · 14턴',
    speakerName: '놈',
    traceOpen: 'Trace',
    traceClose: 'Trace 닫기',
    cardBtn: '수기 카드',
    cardTitle: '수기 · 비 갠 구시가지',
    cardDate: '10월 14일 · 21:40',
    cardLocation: '항구 서점 2층 창가',
    cardBody: '확장 렌더링 예시: 편지와 수기 카드를 이야기 흐름을 깨지 않고 대화 속에 바로 표시합니다.',
    weatherLabels: { illustration: '원화', clear: '맑음', sunset: '노을', rain: '비' },
    themeLabels: { night: '야간', paper: '종이', tide: '조수' },
    rewind: '분기 되돌리기 ↺',
    statusAuto: '14턴 · 자동 진행 중',
    statusReady: '14턴 · 선택해 주세요',
    statusBranchPrefix: '15턴 · ',
    traceSkeleton: '프리셋 골격',
    traceLoreIdle: '아카이브 세계관 (대기)',
    traceMemory: 'MEMORY.md 및 복선',
    traceHistory: '대화 기록',
    opening: [
      { kind: 'narration', text: '창밖의 비가 막 그쳤다. 그녀가 펼쳐둔 책을 책상 가장자리로 밀고 고개를 든다.' },
      { kind: 'dialogue', speaker: '놈', text: '「마침 재밌는 대목이었어. 돌길도 아직 촉촉한데, 오늘 밤은 어디로 가볼까?」' },
      { kind: 'agent', skill: '【아카이브 잔향 · 성공】', text: '백스물여덟 개의 설정이 서랍 속에서 조용히 숨을 고른다. 다음 선택이 내려진 뒤 꼭 필요한 한 장만 꺼내면 충분하다.' },
      { kind: 'agent', skill: '【분기 직감】', text: '다른 길로 가도 괜찮다. 타임라인은 종이 위의 접힌 선 같아서 언제든 제로 카피로 다시 펼칠 수 있다.' },
    ],
    branches: {
      clocktower: {
        name: '구시가지 시계탑',
        sceneTitle: '구시가지 언덕 · 15턴',
        sceneImg: '/images/nom/banners/nom-banner-018.webp',
        portraitImg: '/images/nom/illustrations/nom-illustration-004.webp',
        choiceLabel: '「구시가지 시계탑 쪽으로 걸어가며 바람 좀 쐬자.」',
        playerLine: '「구시가지 시계탑 쪽으로 걸어가며 바람 좀 쐬자.」',
        agentSkill: '【아카이브 잔향 · #04 시계탑 적중】',
        agentLine: '「구시가지 시계탑」 항목만 불러오고 나머지 126개는 무대 뒤에 조용히 남겼다.',
        nomReply: '「좋아. 이 시간엔 계단이 한적해서 항구에 불이 켜지는 게 한눈에 보여.」',
        loreName: '아카이브 세계관 · 시계탑 #04',
        loreTokens: '680 tok',
        lorePct: '30%',
      },
      rain: {
        name: '비 갠 거리',
        sceneTitle: '비 갠 거리 · 15턴',
        sceneImg: '/images/nom/banners/nom-banner-008.webp',
        portraitImg: '/images/nom/illustrations/nom-illustration-005.webp',
        choiceLabel: '「가로등이 켜졌으니 바로 거리로 나가 걸어보자.」',
        playerLine: '「가로등이 켜졌으니 바로 거리로 나가 걸어보자.」',
        agentSkill: '【문맥 직감 · #12 비 갠 거리 적중】',
        agentLine: '투명 우산이 이쪽으로 살짝 기울어진다. 상태창으로 본문을 어지럽히는 대신 MEMORY.md에 조용히 기록했다.',
        nomReply: '「우산 넉넉하니까 좀 더 안쪽으로 와. 비 온 직후 이 거리 불빛이 제일 예뻐.」',
        loreName: '아카이브 세계관 · 비 갠 거리 #12',
        loreTokens: '640 tok',
        lorePct: '28%',
      },
      train: {
        name: '야간 열차',
        sceneTitle: '야간 열차 · 15턴',
        sceneImg: '/images/nom/banners/nom-banner-016.webp',
        portraitImg: '/images/nom/illustrations/nom-illustration-001.webp',
        choiceLabel: '「이 야간 열차를 타고 다음 역까지 가보자.」',
        playerLine: '「이 야간 열차를 타고 다음 역까지 가보자.」',
        agentSkill: '【분기 직감 · #27 야간 열차 적중】',
        agentLine: '열차 문이 닫히며 새로운 제로 카피 분기가 열렸다. 원래 창가 시간선도 그대로 보존된다.',
        nomReply: '「딱 맞춰 탔네. 창가 자리 앉아—출발하면 구시가지 불빛이 한꺼번에 뒤로 흘러가.」',
        loreName: '아카이브 세계관 · 야간 열차 #27',
        loreTokens: '720 tok',
        lorePct: '33%',
      },
      idle: {
        name: '빗방울 세기',
        sceneTitle: '구시가지 창가 · 15턴',
        sceneImg: '/images/nom/banners/nom-banner-005.webp',
        portraitImg: '/images/nom/expressions/nom-expression-008.webp',
        choiceLabel: '「그냥 오늘은 어디도 가지 말고 창문에 맺힌 빗방울이나 세자.」',
        playerLine: '「그냥 오늘은 어디도 가지 말고 창문에 맺힌 빗방울이나 세자.」',
        agentSkill: '【멍때리기 직감】',
        agentLine: '백그라운드 에이전트가 꺼내 두었던 도시 지도를 조용히 서랍에 다시 넣었다. 오늘 밤 680 토큰을 아꼈다.',
        nomReply: '「좋아, 신발도 안 젖고. 주전자 다시 올려둘 테니 어느 빗방울이 먼저 내려오는지 보고 있어.」',
        loreName: '아카이브 세계관 · 오늘 밤 휴업',
        loreTokens: '0 tok',
        lorePct: '4%',
        check: {
          trait: '멍때리기 직감',
          difficultyLabel: '보통',
          target: 8,
          modifiers: [
            { label: '돌길이 아직 젖어 있음', value: 1 },
            { label: '따뜻한 차가 반 주전자 남음', value: 1 },
            { label: '놈은 바람을 쐬고 싶어 함', value: -1 },
          ],
          failAgentLine: '세려고 앉자마자 구름이 걷히며 창문 물방울이 전부 사라져 버렸다.',
          failReply: '「셀 빗방울이 하나도 안 남았네! 어서 모퉁이에서 따뜻한 음료라도 사 오자.」',
        },
      },
    },
  },
}

interface Props {
  locale?: SiteLocale
  avatar: DisplayImage
  landed: boolean
  reducedMotion?: boolean
}

export default function DiscoStage({ locale = 'zh-CN', avatar, landed, reducedMotion = false }: Props) {
  const copy = STAGE_COPY[locale]
  const [entries, setEntries] = useState<TapeEntry[]>([])
  const [choicesReady, setChoicesReady] = useState(false)
  const [activeBranch, setActiveBranch] = useState<BranchKey | null>(null)
  const [sceneImg, setSceneImg] = useState(INITIAL_SCENE_IMG)
  const [wipeImg, setWipeImg] = useState<string | null>(null)
  const [wipeActive, setWipeActive] = useState(false)
  const [portraitSrc, setPortraitSrc] = useState(avatar.src)
  const [traceOpen, setTraceOpen] = useState(false)
  const [weather, setWeather] = useState<Weather>('illustration')
  const [readingTheme, setReadingTheme] = useState<ReadingTheme>('night')
  const [cardShown, setCardShown] = useState(false)
  const [isAdvancing, setIsAdvancing] = useState(false)

  const autoStartedRef = useRef(false)
  const timersRef = useRef<number[]>([])
  const wipeTimerRef = useRef<number>(0)
  const tapeRef = useRef<HTMLDivElement>(null)

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id))
    timersRef.current = []
    window.clearTimeout(wipeTimerRef.current)
    wipeTimerRef.current = 0
  }

  // Only clear timers on actual unmount so scroll jitter never kills the opening sequence!
  useEffect(() => () => clearTimers(), [])

  // Auto-play opening sequence as soon as the stage lands (runs completely through all 4 beats + choices)
  useEffect(() => {
    if (!landed || autoStartedRef.current) return
    autoStartedRef.current = true

    if (reducedMotion) {
      setEntries(copy.opening.map((item, idx) => ({ ...item, id: `open-${idx}` })))
      setChoicesReady(true)
      return
    }

    const delays = [140, 820, 1620, 2460]
    copy.opening.forEach((item, idx) => {
      const id = window.setTimeout(() => {
        setEntries((prev) => [...prev, { ...item, id: `open-${idx}` }])
      }, delays[idx])
      timersRef.current.push(id)
    })

    const readyId = window.setTimeout(() => setChoicesReady(true), 2900)
    timersRef.current.push(readyId)
  }, [landed, reducedMotion, copy])

  useEffect(() => {
    const el = tapeRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [entries, choicesReady])

  const triggerWipe = (nextImg: string) => {
    window.clearTimeout(wipeTimerRef.current)
    if (reducedMotion) {
      setSceneImg(nextImg)
      return
    }
    setWipeImg(nextImg)
    setWipeActive(false)
    requestAnimationFrame(() => {
      requestAnimationFrame(() => setWipeActive(true))
    })
    wipeTimerRef.current = window.setTimeout(() => {
      setSceneImg(nextImg)
      setWipeImg(null)
      setWipeActive(false)
      wipeTimerRef.current = 0
    }, 760)
  }

  const handleChoose = (key: BranchKey) => {
    if (isAdvancing) return
    const b = copy.branches[key]
    const roll = b.check ? roll2d6Check(b.check) : null
    const skillHeader = b.check && roll ? formatRollHeader(b.check.trait, roll, locale) : b.agentSkill
    const agentText = b.check && roll && !roll.passed ? (b.check.failAgentLine ?? b.agentLine) : b.agentLine
    const nomText = b.check && roll && !roll.passed ? b.check.failReply : b.nomReply
    const checkOutcome: 'pass' | 'fail' | undefined = roll ? (roll.passed ? 'pass' : 'fail') : undefined

    setIsAdvancing(true)
    setActiveBranch(key)
    if (weather !== 'illustration') setWeather('illustration')

    setEntries((prev) => [
      ...prev.map((item) => ({ ...item, past: true })),
      { id: `p-${Date.now()}`, kind: 'player', text: b.playerLine },
    ])

    const t1 = window.setTimeout(() => {
      setEntries((prev) => [
        ...prev,
        { id: `a-${Date.now()}`, kind: 'agent', skill: skillHeader, checkOutcome, text: agentText },
      ])
    }, reducedMotion ? 0 : 380)

    const t2 = window.setTimeout(() => {
      triggerWipe(b.sceneImg)
      setPortraitSrc(b.portraitImg)
      setEntries((prev) => [
        ...prev,
        { id: `n-${Date.now()}`, kind: 'dialogue', speaker: copy.speakerName, text: nomText },
      ])
      setIsAdvancing(false)
    }, reducedMotion ? 0 : 860)

    timersRef.current.push(t1, t2)
  }

  const handleInsertCard = () => {
    if (cardShown) {
      setCardShown(false)
      setEntries((prev) => prev.filter((item) => item.kind !== 'card'))
      return
    }
    setCardShown(true)
    setEntries((prev) => [
      ...prev,
      {
        id: `card-${Date.now()}`,
        kind: 'card',
        text: copy.cardBody,
        cardMeta: { title: copy.cardTitle, date: copy.cardDate, location: copy.cardLocation },
      },
    ])
  }

  const handleRewind = () => {
    clearTimers()
    setActiveBranch(null)
    setIsAdvancing(false)
    setCardShown(false)
    setWeather('illustration')
    setPortraitSrc(avatar.src)
    triggerWipe(INITIAL_SCENE_IMG)
    setEntries(copy.opening.map((item, idx) => ({ ...item, id: `open-rw-${idx}` })))
    setChoicesReady(true)
  }

  const currentBranch = activeBranch ? copy.branches[activeBranch] : null
  const sceneTitle = currentBranch ? currentBranch.sceneTitle : copy.initialSceneTitle
  const statusText = currentBranch
    ? `${copy.statusBranchPrefix}${currentBranch.name}`
    : choicesReady
      ? copy.statusReady
      : copy.statusAuto

  const weathers: Weather[] = ['illustration', 'clear', 'sunset', 'rain']
  const themes: ReadingTheme[] = ['night', 'paper', 'tide']

  return (
    <div className="disco-stage" data-landed={landed ? 'true' : 'false'} data-reading-theme={readingTheme} data-sky-active={weather !== 'illustration' ? 'true' : 'false'}>
      {/* Full-bleed world scene + live The World 3D sky & cloud backdrop */}
      <div className="disco-stage__world">
        <img className="disco-stage__bg" src={sceneImg} alt={sceneTitle} />

        {wipeImg && (
          <div className={`disco-stage__wipe${wipeActive ? ' is-active' : ''}`} aria-hidden="true">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div
                key={i}
                className="disco-stage__wipe-strip"
                style={{
                  backgroundImage: `url("${wipeImg}")`,
                  ['--strip-l' as string]: `${(i * (100 / 6)).toFixed(2)}%`,
                  ['--strip-r' as string]: `${(100 - (i + 1) * (100 / 6)).toFixed(2)}%`,
                  transitionDelay: `${i * 52}ms`,
                }}
              />
            ))}
          </div>
        )}

        <WeatherBackdrop weather={weather} />
        <div className="disco-stage__scrim" aria-hidden="true" />

        {/* Minimal top-left HUD integrating Trace + Weather + Theme + Custom Render */}
        <div className="disco-stage__hud">
          <span className="disco-stage__scene-title">{sceneTitle}</span>

          <div className="disco-stage__hud-group">
            <button
              type="button"
              className={`disco-stage__hud-btn${traceOpen ? ' is-active' : ''}`}
              onClick={() => setTraceOpen((v) => !v)}
            >
              {traceOpen ? copy.traceClose : copy.traceOpen}
            </button>

            <button
              type="button"
              className={`disco-stage__hud-btn${cardShown ? ' is-active' : ''}`}
              onClick={handleInsertCard}
            >
              {copy.cardBtn}
            </button>
          </div>

          <div className="disco-stage__hud-group" role="group" aria-label="The World">
            {weathers.map((w) => (
              <button
                key={w}
                type="button"
                className={`disco-stage__hud-btn${weather === w ? ' is-active' : ''}`}
                onClick={() => setWeather(w)}
              >
                {copy.weatherLabels[w]}
              </button>
            ))}
          </div>

          <div className="disco-stage__hud-group" role="group" aria-label="Theme">
            {themes.map((th) => (
              <button
                key={th}
                type="button"
                className={`disco-stage__hud-btn${readingTheme === th ? ' is-active' : ''}`}
                onClick={() => setReadingTheme(th)}
              >
                {copy.themeLabels[th]}
              </button>
            ))}
          </div>
        </div>

        {/* Optional frameless Trace readout on left open scene */}
        <div className={`disco-stage__trace${traceOpen ? ' is-open' : ''}`} aria-hidden={!traceOpen}>
          <div className="disco-stage__trace-row">
            <div className="disco-stage__trace-head"><span>{copy.traceSkeleton}</span><span>480 tok</span></div>
            <div className="disco-stage__trace-bar"><i style={{ width: '20%' }} /></div>
          </div>
          <div className="disco-stage__trace-row">
            <div className="disco-stage__trace-head">
              <span>{currentBranch ? currentBranch.loreName : copy.traceLoreIdle}</span>
              <span>{currentBranch ? currentBranch.loreTokens : '0 tok'}</span>
            </div>
            <div className="disco-stage__trace-bar"><i style={{ width: currentBranch ? currentBranch.lorePct : '4%' }} /></div>
          </div>
          <div className="disco-stage__trace-row">
            <div className="disco-stage__trace-head"><span>{copy.traceMemory}</span><span>380 tok</span></div>
            <div className="disco-stage__trace-bar"><i style={{ width: '16%' }} /></div>
          </div>
          <div className="disco-stage__trace-row">
            <div className="disco-stage__trace-head"><span>{copy.traceHistory}</span><span>860 tok</span></div>
            <div className="disco-stage__trace-bar"><i style={{ width: '36%' }} /></div>
          </div>
        </div>
      </div>

      {/* Top-hung floating bookmark (desktop) / clean full-width narrative panel (mobile) */}
      <aside className="disco-bookmark" aria-label={copy.speakerName}>
        <img
          className="disco-bookmark__portrait"
          data-journey-avatar
          src={portraitSrc}
          alt={copy.speakerName}
        />

        <div className="disco-bookmark__mobile-head">
          <div>
            <strong>{copy.speakerName}</strong>
            <span>{statusText}</span>
          </div>
          {activeBranch && (
            <button type="button" className="disco-bookmark__rewind" onClick={handleRewind}>
              {copy.rewind}
            </button>
          )}
        </div>

        <div className="disco-bookmark__tape" ref={tapeRef}>
          {entries.map((entry) =>
            entry.kind === 'card' && entry.cardMeta ? (
              <div key={entry.id} className="disco-entry disco-entry--card">
                <div className="disco-card__head">
                  <strong>{entry.cardMeta.title}</strong>
                  <span>{entry.cardMeta.date}</span>
                </div>
                <p className="disco-card__loc">{entry.cardMeta.location}</p>
                <p className="disco-card__body">{entry.text}</p>
              </div>
            ) : (
              <div
                key={entry.id}
                className={`disco-entry disco-entry--${entry.kind}${entry.checkOutcome ? ` is-check-${entry.checkOutcome}` : ''}${entry.past ? ' is-past' : ''}`}
              >
                {entry.speaker && <span className="disco-entry__speaker">{entry.speaker}</span>}
                {entry.skill && <span className="disco-entry__skill">{entry.skill}</span>}
                <span>{entry.text}</span>
              </div>
            )
          )}

          <div className="disco-bookmark__controls">
            <div className={`disco-choices${choicesReady ? ' is-ready' : ''}`}>
              {(['clocktower', 'rain', 'train', 'idle'] as BranchKey[]).map((key, idx) => {
                const branch = copy.branches[key]
                const check = branch.check
                const bonus = check ? getModifierSum(check.modifiers) : 0
                const chance = check ? calc2d6Chance(check.target, bonus) : 0
                return (
                  <div key={key} className="disco-choice-wrap">
                    {check && (
                      <div className="disco-check-popover" role="tooltip">
                        <div className="disco-check-popover__head">
                          <span className="disco-check-popover__trait">{check.trait}</span>
                          <span className="disco-check-popover__pct">{chance}%</span>
                        </div>
                        <div className="disco-check-popover__rule">
                          2d6 {formatBonus(bonus)} ≥ {check.target} · {check.difficultyLabel}
                        </div>
                        <ul className="disco-check-popover__mods">
                          {check.modifiers.map((mod) => (
                            <li key={mod.label} className={mod.value >= 0 ? 'is-pos' : 'is-neg'}>
                              <span className="disco-check-popover__val">{formatBonus(mod.value)}</span>
                              <span>{mod.label}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    <button
                      type="button"
                      className={`disco-choice${activeBranch === key ? ' is-chosen' : ''}`}
                      onClick={() => handleChoose(key)}
                    >
                      <span className="disco-choice__num">{idx + 1}.</span>
                      <span>
                        {check && (
                          <span className="disco-check-badge">{check.trait} · {chance}%</span>
                        )}
                        {branch.choiceLabel}
                      </span>
                    </button>
                  </div>
                )
              })}
            </div>

            <div className="disco-bookmark__foot">
              <span>{statusText}</span>
              {activeBranch && (
                <button type="button" className="disco-bookmark__rewind" onClick={handleRewind}>
                  {copy.rewind}
                </button>
              )}
            </div>
          </div>
        </div>
      </aside>
    </div>
  )
}
