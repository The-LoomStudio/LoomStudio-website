import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type WheelEvent as ReactWheelEvent,
} from 'react';
import { AnimatePresence, domMax, m } from 'motion/react';
import {
  Activity,
  Archive,
  BookOpen,
  Boxes,
  Cloud,
  Cpu,
  Database,
  FileCode2,
  GitBranch,
  HardDrive,
  KeyRound,
  Layers,
  Layout,
  Plug,
  ShieldCheck,
} from 'lucide-react';
import SiteMotion from '../motion/SiteMotion';
import type { DisplayImage } from '../../lib/site-images';
import { formatRollHeader, roll2d6Check } from '../../lib/dice-check';
import {
  GLOBAL_BANTERS,
  HUBS,
  MACRO_EDGES,
  QUESTS,
  SWARM_AGENTS,
  type BanterSpec,
  type ChildEdgeSpec,
  type HubId,
  type HubSpec,
  type MacroEdgeSpec,
  type SocketSide,
  type SubIconKey,
  type SubNodeSpec,
} from './spatial-data';
import { BottomStageDeck } from './BottomStageDeck';
import { DiscoBookmark, type TapeEntry } from './DiscoBookmark';
import './architecture-map.css';

export type MapProps = {
  nom: DisplayImage;
  nomGuide: DisplayImage;
  cardCover: DisplayImage;
};

interface CameraState {
  x: number;
  y: number;
  k: number;
}

const SUB_COMPACT_H = 84;
const SUB_FULL_H = 148;

const SUB_ICONS: Record<SubIconKey, typeof Layout> = {
  view: Layout,
  codec: Boxes,
  story: GitBranch,
  lore: BookOpen,
  work: Activity,
  compose: Layers,
  loop: Cpu,
  gate: ShieldCheck,
  sqlite: Database,
  bytes: HardDrive,
  secret: KeyRound,
  host: Plug,
  script: FileCode2,
  adapter: Archive,
  cloud: Cloud,
};

function getWorldBounds() {
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  const expand = (x: number, y: number) => {
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  };
  for (const h of HUBS) {
    expand(h.x - h.w / 2, h.y - h.h / 2);
    expand(h.x + h.w / 2, h.y + h.h / 2);
    for (const c of h.children) {
      expand(c.wx - c.w / 2, c.wy - SUB_FULL_H / 2);
      expand(c.wx + c.w / 2, c.wy + SUB_FULL_H / 2);
    }
  }
  return { minX: minX - 48, maxX: maxX + 48, minY: minY - 48, maxY: maxY + 48, w: maxX - minX + 96, h: maxY - minY + 96 };
}

const WORLD_BOUNDS = getWorldBounds();

function buildBezierEdge(
  sx: number,
  sy: number,
  snx: number,
  sny: number,
  tx: number,
  ty: number,
  tnx: number,
  tny: number,
  labelSide: 1 | -1 = -1,
  labelOff = 22,
  portGap = 6,
) {
  const dist = Math.hypot(tx - sx, ty - sy);
  if (dist < 14) return null;

  const tipX = tx + tnx * portGap;
  const tipY = ty + tny * portGap;

  const handleLen = Math.max(52, Math.min(185, dist * 0.44));
  const c1x = sx + snx * handleLen;
  const c1y = sy + sny * handleLen;
  const c2x = tipX + tnx * handleLen;
  const c2y = tipY + tny * handleLen;

  const mx = 0.125 * sx + 0.375 * c1x + 0.375 * c2x + 0.125 * tipX;
  const my = 0.125 * sy + 0.375 * c1y + 0.375 * c2y + 0.125 * tipY;

  const dtx = 0.75 * (c1x - sx) + 1.5 * (c2x - c1x) + 0.75 * (tipX - c2x);
  const dty = 0.75 * (c1y - sy) + 1.5 * (c2y - c1y) + 0.75 * (tipY - c2y);
  const tLen = Math.hypot(dtx, dty) || 1;
  const onx = (-dty / tLen) * labelSide;
  const ony = (dtx / tLen) * labelSide;

  const lx = mx + onx * labelOff;
  const ly = my + ony * labelOff;

  const ux = -tnx;
  const uy = -tny;
  const headLen = 7.8;
  const headHalfW = 3.5;
  const baseX = tipX - ux * headLen;
  const baseY = tipY - uy * headLen;
  const alx = baseX - uy * headHalfW;
  const aly = baseY + ux * headHalfW;
  const arx = baseX + uy * headHalfW;
  const ary = baseY - ux * headHalfW;

  let calloutTx = '-50%';
  let calloutTy = '-50%';
  if (Math.abs(onx) > Math.abs(ony)) {
    calloutTx = onx > 0 ? '6px' : 'calc(-100% - 6px)';
  } else {
    calloutTy = ony < 0 ? 'calc(-100% - 3px)' : '4px';
  }

  return {
    d: `M${sx.toFixed(1)},${sy.toFixed(1)} C${c1x.toFixed(1)},${c1y.toFixed(1)} ${c2x.toFixed(1)},${c2y.toFixed(1)} ${baseX.toFixed(1)},${baseY.toFixed(1)}`,
    sx,
    sy,
    tx,
    ty,
    mx,
    my,
    lx,
    ly,
    calloutTransform: `translate(${calloutTx}, ${calloutTy})`,
    arrowPoints: `${tipX.toFixed(1)},${tipY.toFixed(1)} ${alx.toFixed(1)},${aly.toFixed(1)} ${arx.toFixed(1)},${ary.toFixed(1)}`,
  };
}

function getHubSocket(
  hub: HubSpec,
  side: SocketSide,
  off = 0,
): { x: number; y: number; nx: number; ny: number } {
  const hw = hub.w / 2;
  const hh = hub.h / 2;
  if (side === 'right') return { x: hub.x + hw, y: hub.y + off * hub.h, nx: 1, ny: 0 };
  if (side === 'left') return { x: hub.x - hw, y: hub.y + off * hub.h, nx: -1, ny: 0 };
  if (side === 'bottom') return { x: hub.x + off * hub.w, y: hub.y + hh, nx: 0, ny: 1 };
  return { x: hub.x + off * hub.w, y: hub.y - hh, nx: 0, ny: -1 };
}

function getSubSocket(
  sub: SubNodeSpec,
  side: SocketSide,
  off = 0,
  isExpanded = false,
): { x: number; y: number; nx: number; ny: number } {
  const scale = isExpanded ? 1 : 0.9;
  const w = sub.w * scale;
  const h = (isExpanded ? SUB_FULL_H : SUB_COMPACT_H) * scale;
  const hw = w / 2;
  const hh = h / 2;
  if (side === 'right') return { x: sub.wx + hw, y: sub.wy + off * h, nx: 1, ny: 0 };
  if (side === 'left') return { x: sub.wx - hw, y: sub.wy + off * h, nx: -1, ny: 0 };
  if (side === 'bottom') return { x: sub.wx + off * w, y: sub.wy + hh, nx: 0, ny: 1 };
  return { x: sub.wx + off * w, y: sub.wy - hh, nx: 0, ny: -1 };
}

export default function ArchitectureMap(_props: MapProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const selFrameRef = useRef<HTMLDivElement>(null);

  // Camera state + smooth 60fps lerp refs
  const [cam, setCam] = useState<CameraState>({ x: 0, y: 0, k: 0.46 });
  const camRef = useRef<CameraState>({ x: 0, y: 0, k: 0.46 });
  const targetRef = useRef<CameraState>({ x: 0, y: 0, k: 0.46 });

  // Mouse normalized coords for 3D selection frame parallax (direct 60fps DOM loop like V8!)
  const mouseRef = useRef({ x: 0, y: 0, tx: 0, ty: 0 });
  const selBoxRef = useRef({ x: 0, y: 0, w: 326, h: 264, init: false });

  // Pan drag state
  const dragRef = useRef({
    active: false,
    pointerId: -1,
    startX: 0,
    startY: 0,
    camStartX: 0,
    camStartY: 0,
    moved: false,
  });

  // Selection, focus & bookmark state (Bookmark closed initially for full-bleed whitespace)
  const [focusedHubId, setFocusedHubId] = useState<HubId | null>(null);
  const [selectedHubId, setSelectedHubId] = useState<HubId>('runtime');
  const [selectedSubId, setSelectedSubId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [bookmarkOpen, setBookmarkOpen] = useState(false);
  const [tape, setTape] = useState<TapeEntry[]>([]);
  const [contractRevealed, setContractRevealed] = useState(false);
  const [usedBanterIds, setUsedBanterIds] = useState<string[]>([]);
  const [globalBanterIdx, setGlobalBanterIdx] = useState(0);
  const tapeIdRef = useRef(1);
  const lastTapeKeyRef = useRef<string | null>(null);

  // Quest state
  const [activeQuest, setActiveQuest] = useState<'free' | 'turn' | 'lore'>('free');
  const [questStepIdx, setQuestStepIdx] = useState(0);

  // Swarm Computer Use Cursors state
  const [swarmEnabled, setSwarmEnabled] = useState(true);
  const [userIdle, setUserIdle] = useState(true);
  const [swarmIndices, setSwarmIndices] = useState<number[]>(() => SWARM_AGENTS.map(() => 0));
  const [swarmPing, setSwarmPing] = useState(0);
  const idleTimerRef = useRef<number | null>(null);

  // Ambient canvas writing tick
  const [ambientStep, setAmbientStep] = useState(0);

  const hubById = useMemo(() => {
    const map = new Map<HubId, HubSpec>();
    for (const h of HUBS) map.set(h.id, h);
    return map;
  }, []);

  const subById = useMemo(() => {
    const map = new Map<string, SubNodeSpec>();
    for (const h of HUBS) {
      for (const c of h.children) map.set(c.id, c);
    }
    return map;
  }, []);

  const activeHub = hubById.get(selectedHubId) ?? HUBS[1];
  const activeSub = selectedSubId ? subById.get(selectedSubId) ?? null : null;

  // Keep latest selection target in ref for 60fps screen-space 3D parallax selection frame
  const selTargetRef = useRef<{ cx: number; cy: number; w: number; h: number; accent: string }>({
    cx: activeHub.x,
    cy: activeHub.y,
    w: activeHub.w,
    h: activeHub.h,
    accent: activeHub.accent,
  });

  useEffect(() => {
    if (activeSub) {
      const isExpanded = focusedHubId === activeSub.parentId;
      const scale = isExpanded ? 1 : 0.9;
      selTargetRef.current = {
        cx: activeSub.wx,
        cy: activeSub.wy,
        w: activeSub.w * scale,
        h: (isExpanded ? SUB_FULL_H : SUB_COMPACT_H) * scale,
        accent: activeHub.accent,
      };
    } else {
      selTargetRef.current = {
        cx: activeHub.x,
        cy: activeHub.y,
        w: activeHub.w,
        h: activeHub.h,
        accent: activeHub.accent,
      };
    }
  }, [activeHub, activeSub, focusedHubId]);

  // Unified 60fps loop: inertial camera lerp + V8 screen-space 3D parallax selection frame
  useEffect(() => {
    let rafId = 0;
    const tick = () => {
      // 1. Camera lerp
      const cur = camRef.current;
      const tgt = targetRef.current;
      const dx = tgt.x - cur.x;
      const dy = tgt.y - cur.y;
      const dk = tgt.k - cur.k;
      if (Math.abs(dx) > 0.15 || Math.abs(dy) > 0.15 || Math.abs(dk) > 0.0005) {
        const next = {
          x: cur.x + dx * 0.14,
          y: cur.y + dy * 0.14,
          k: cur.k + dk * 0.14,
        };
        camRef.current = next;
        setCam(next);
      }

      // 2. Smooth mouse lerp
      const ms = mouseRef.current;
      ms.x += (ms.tx - ms.x) * 0.09;
      ms.y += (ms.ty - ms.y) * 0.09;

      // 3. Screen-space 3D parallax selection frame (EXACT V8 feel)
      const frameEl = selFrameRef.current;
      if (frameEl) {
        const st = selTargetRef.current;
        const c = camRef.current;
        const pad = 12;
        const tx = c.x + (st.cx - st.w / 2) * c.k - pad;
        const ty = c.y + (st.cy - st.h / 2) * c.k - pad;
        const tw = st.w * c.k + pad * 2;
        const th = st.h * c.k + pad * 2;

        const sb = selBoxRef.current;
        if (!sb.init) {
          sb.x = tx;
          sb.y = ty;
          sb.w = tw;
          sb.h = th;
          sb.init = true;
        } else {
          sb.x += (tx - sb.x) * 0.22;
          sb.y += (ty - sb.y) * 0.22;
          sb.w += (tw - sb.w) * 0.22;
          sb.h += (th - sb.h) * 0.22;
        }

        const px = ms.x * 18;
        const py = ms.y * 14;
        const rotY = ms.x * 5.5;
        const rotX = -ms.y * 4.5;

        frameEl.style.width = `${sb.w.toFixed(1)}px`;
        frameEl.style.height = `${sb.h.toFixed(1)}px`;
        frameEl.style.setProperty('--sel-color', st.accent);
        frameEl.style.transform = `translate3d(${(sb.x + px).toFixed(2)}px, ${(sb.y + py).toFixed(2)}px, 28px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg)`;
      }

      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const computeFitCamera = useCallback((): CameraState => {
    const el = stageRef.current;
    const vw = el ? el.clientWidth : window.innerWidth;
    const vh = el ? el.clientHeight : window.innerHeight;
    // Bottom dock is collapsed by default (~48px) and bookmark closed by default -> generous overview zoom!
    const padX = vw < 768 ? 28 : 88;
    const padTop = 64;
    const padBottom = 74;
    const usableW = Math.max(320, vw - padX * 2);
    const usableH = Math.max(260, vh - padTop - padBottom);
    const k = Math.min(0.62, Math.max(0.28, Math.min(usableW / (WORLD_BOUNDS.w + 80), usableH / (WORLD_BOUNDS.h + 80))));
    const worldCx = (WORLD_BOUNDS.minX + WORLD_BOUNDS.maxX) / 2;
    const worldCy = (WORLD_BOUNDS.minY + WORLD_BOUNDS.maxY) / 2;
    const viewCx = vw / 2;
    const viewCy = padTop + usableH / 2;
    return {
      x: viewCx - worldCx * k,
      y: viewCy - worldCy * k,
      k,
    };
  }, []);

  const fitView = useCallback(
    (immediate = false) => {
      setFocusedHubId(null);
      setSelectedSubId(null);
      const next = computeFitCamera();
      targetRef.current = next;
      if (immediate) {
        camRef.current = next;
        setCam(next);
      }
    },
    [computeFitCamera],
  );

  const focusCameraOnWorld = useCallback(
    (wx: number, wy: number, targetK: number, assumeBookmarkOpen = true) => {
      const el = stageRef.current;
      const vw = el ? el.clientWidth : window.innerWidth;
      const vh = el ? el.clientHeight : window.innerHeight;
      const rightReserve = assumeBookmarkOpen && vw >= 960 ? 380 : 0;
      const viewCx = (vw - rightReserve) / 2;
      const viewCy = (vh - 48) / 2;
      const clampedK = Math.min(1.25, Math.max(0.36, targetK * (vw < 768 ? 0.68 : 1)));
      targetRef.current = {
        x: viewCx - wx * clampedK,
        y: viewCy - wy * clampedK,
        k: clampedK,
      };
    },
    [],
  );

  const pushTape = useCallback((entries: Omit<TapeEntry, 'id'>[], dedupeKey?: string) => {
    if (dedupeKey && lastTapeKeyRef.current === dedupeKey) return;
    lastTapeKeyRef.current = dedupeKey ?? null;
    setTape((prev) => {
      const appended = entries.map((e) => ({ ...e, id: tapeIdRef.current++ }));
      return [...prev.slice(-16), ...appended];
    });
  }, []);

  const markUserActive = useCallback(() => {
    setUserIdle(false);
    if (idleTimerRef.current !== null) window.clearTimeout(idleTimerRef.current);
    idleTimerRef.current = window.setTimeout(() => {
      setUserIdle(true);
    }, 5200);
  }, []);

  // Initial fit + Esc shortcut + resize + URL hash deep-link
  useEffect(() => {
    fitView(true);

    const hash = window.location.hash.replace(/^#/, '');
    if (hash) {
      const params = new URLSearchParams(hash);
      const modId = params.get('module');
      const hubParam = params.get('hub') as HubId | null;
      if (modId && subById.has(modId)) {
        const sub = subById.get(modId)!;
        const hub = hubById.get(sub.parentId)!;
        setSelectedHubId(hub.id);
        setFocusedHubId(hub.id);
        setSelectedSubId(sub.id);
        setBookmarkOpen(true);
        pushTape([
          { kind: 'action', text: `直达模块：${sub.title}` },
          { kind: 'lead', text: sub.lead },
          { kind: 'skill', title: sub.skillTitle, text: sub.skillText },
        ]);
        window.setTimeout(() => {
          focusCameraOnWorld(sub.wx, sub.wy, 0.96, true);
        }, 120);
      } else if (hubParam && hubById.has(hubParam)) {
        const hub = hubById.get(hubParam)!;
        setSelectedHubId(hub.id);
        setFocusedHubId(hub.id);
        setBookmarkOpen(true);
        pushTape([
          { kind: 'action', text: `直达模块：${hub.title}` },
          { kind: 'lead', text: hub.lead },
          { kind: 'skill', title: hub.skillTitle, text: hub.skillText },
        ]);
        window.setTimeout(() => {
          focusCameraOnWorld(hub.focusX, hub.focusY, hub.focusK, true);
        }, 120);
      }
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') fitView(false);
    };
    const onResize = () => {
      if (!focusedHubId) fitView(false);
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
      if (idleTimerRef.current !== null) window.clearTimeout(idleTimerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Swarm Agent autonomous patrol loop
  useEffect(() => {
    if (!swarmEnabled || !userIdle) return;
    const timer = window.setInterval(() => {
      setSwarmIndices((prev) =>
        prev.map((idx, agentIdx) => (idx + 1) % SWARM_AGENTS[agentIdx].waypoints.length),
      );
      setSwarmPing((p) => p + 1);
    }, 3400);
    return () => window.clearInterval(timer);
  }, [swarmEnabled, userIdle]);

  // Ambient background canvas writing pulse
  useEffect(() => {
    const timer = window.setInterval(() => {
      setAmbientStep((s) => (s + 1) % 36);
    }, 260);
    return () => window.clearInterval(timer);
  }, []);

  // Quest progression timer
  useEffect(() => {
    if (activeQuest === 'free') return;
    const quest = QUESTS.find((q) => q.id === activeQuest);
    if (!quest) return;
    const step = quest.steps[questStepIdx];
    if (!step) return;

    const hub = hubById.get(step.hub);
    const sub = subById.get(step.node);
    if (hub && sub) {
      setSelectedHubId(hub.id);
      setFocusedHubId(hub.id);
      setSelectedSubId(sub.id);
      setContractRevealed(false);
      setBookmarkOpen(true);
      pushTape([
        { kind: 'action', text: `${quest.shortTitle} · ${questStepIdx + 1}/${quest.steps.length}` },
        { kind: 'lead', text: step.beat },
        { kind: 'skill', title: sub.skillTitle, text: sub.skillText },
      ]);
      focusCameraOnWorld(sub.wx, sub.wy, 0.92, true);
    }

    if (questStepIdx < quest.steps.length - 1) {
      const nextTimer = window.setTimeout(() => {
        setQuestStepIdx((i) => i + 1);
      }, 3600);
      return () => window.clearTimeout(nextTimer);
    }
  }, [activeQuest, questStepIdx, hubById, subById, pushTape, focusCameraOnWorld]);

  // Interactions
  const handleSelectHub = useCallback(
    (hub: HubSpec, shouldZoom = false) => {
      markUserActive();
      setActiveQuest('free');
      const alreadySelected = selectedHubId === hub.id && !selectedSubId && bookmarkOpen;
      setSelectedHubId(hub.id);
      setSelectedSubId(null);
      setContractRevealed(false);
      setBookmarkOpen(true);

      if (shouldZoom || alreadySelected) {
        setFocusedHubId(hub.id);
        focusCameraOnWorld(hub.focusX, hub.focusY, hub.focusK, true);
        pushTape(
          [
            { kind: 'action', text: `拆开查看「${hub.title}」` },
            { kind: 'lead', text: hub.lead },
            { kind: 'skill', title: hub.skillTitle, text: hub.skillText },
          ],
          `hub:${hub.id}`,
        );
      } else {
        pushTape(
          [
            { kind: 'action', text: `查看「${hub.title}」` },
            { kind: 'lead', text: hub.lead },
            { kind: 'skill', title: hub.skillTitle, text: hub.skillText },
          ],
          `hub:${hub.id}`,
        );
      }
    },
    [bookmarkOpen, focusCameraOnWorld, markUserActive, pushTape, selectedHubId, selectedSubId],
  );

  const handleSelectSub = useCallback(
    (sub: SubNodeSpec) => {
      markUserActive();
      setActiveQuest('free');
      const hub = hubById.get(sub.parentId)!;
      setSelectedHubId(hub.id);
      setFocusedHubId(hub.id);
      setSelectedSubId(sub.id);
      setContractRevealed(false);
      setBookmarkOpen(true);
      focusCameraOnWorld(hub.focusX, hub.focusY, Math.max(hub.focusK, 0.9), true);
      pushTape(
        [
          { kind: 'action', text: `看看「${sub.title}」` },
          { kind: 'lead', text: sub.lead },
          { kind: 'skill', title: sub.skillTitle, text: sub.skillText },
        ],
        `sub:${sub.id}`,
      );
    },
    [focusCameraOnWorld, hubById, markUserActive, pushTape],
  );

  const handleSelectQuest = useCallback(
    (q: 'free' | 'turn' | 'lore') => {
      markUserActive();
      setActiveQuest(q);
      setQuestStepIdx(0);
      if (q === 'free') {
        fitView(false);
      }
    },
    [fitView, markUserActive],
  );

  const handleRevealContract = useCallback(() => {
    if (!activeSub || contractRevealed) return;
    setContractRevealed(true);
    pushTape([
      {
        kind: 'contract',
        title: activeSub.title,
        contract: activeSub.contract,
        sourceUrl: activeSub.sourceUrl,
      },
    ]);
  }, [activeSub, contractRevealed, pushTape]);

  const handleNextHub = useCallback(() => {
    const idx = HUBS.findIndex((h) => h.id === selectedHubId);
    const next = HUBS[(idx + 1) % HUBS.length];
    handleSelectHub(next, focusedHubId !== null);
  }, [focusedHubId, handleSelectHub, selectedHubId]);

  const handleNextSub = useCallback(() => {
    if (!activeHub || !activeSub) return;
    const idx = activeHub.children.findIndex((c) => c.id === activeSub.id);
    const next = activeHub.children[(idx + 1) % activeHub.children.length];
    handleSelectSub(next);
  }, [activeHub, activeSub, handleSelectSub]);

  const handleTriggerBanter = useCallback(
    (banter: BanterSpec, isGlobal: boolean) => {
      markUserActive();
      if (banter.check) {
        const res = roll2d6Check(banter.check);
        pushTape([
          { kind: 'player', text: banter.playerLine },
          {
            kind: 'skill',
            title: formatRollHeader(banter.check.trait, res, 'zh-CN'),
            text: '',
            checkOutcome: res.passed ? 'pass' : 'fail',
          },
          { kind: 'lead', text: res.passed ? banter.reply : banter.check.failReply },
        ]);
      } else {
        pushTape([
          { kind: 'player', text: banter.playerLine },
          { kind: 'skill', title: banter.skillCheck, text: '' },
          { kind: 'lead', text: banter.reply },
        ]);
      }
      if (isGlobal) {
        setGlobalBanterIdx((i) => (i + 1) % GLOBAL_BANTERS.length);
      } else {
        setUsedBanterIds((prev) => (prev.includes(banter.id) ? prev : [...prev, banter.id]));
      }
    },
    [markUserActive, pushTape],
  );

  // Stage pointer handlers
  const onStagePointerDown = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      if ((e.target as HTMLElement).closest('button, a, .arch-node, .disco-bookmark, .archmap-bottom-dock')) {
        return;
      }
      markUserActive();
      e.currentTarget.setPointerCapture(e.pointerId);
      dragRef.current = {
        active: true,
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        camStartX: targetRef.current.x,
        camStartY: targetRef.current.y,
        moved: false,
      };
    },
    [markUserActive],
  );

  const onStagePointerMove = useCallback((e: ReactPointerEvent<HTMLDivElement>) => {
    // Feed normalized screen coordinates to 60fps 3D selection frame parallax
    mouseRef.current.tx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
    mouseRef.current.ty = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;

    const d = dragRef.current;
    if (!d.active || d.pointerId !== e.pointerId) return;
    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;
    if (Math.hypot(dx, dy) > 4) d.moved = true;
    targetRef.current = {
      x: d.camStartX + dx,
      y: d.camStartY + dy,
      k: targetRef.current.k,
    };
  }, []);

  const onStagePointerUp = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      const d = dragRef.current;
      if (d.active && d.pointerId === e.pointerId) {
        const wasClick = !d.moved;
        d.active = false;
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
        if (wasClick && focusedHubId) {
          fitView(false);
        }
      }
    },
    [fitView, focusedHubId],
  );

  const onStageWheel = useCallback(
    (e: ReactWheelEvent<HTMLDivElement>) => {
      if ((e.target as HTMLElement).closest('.disco-bookmark, .archmap-bottom-dock')) return;
      e.preventDefault();
      markUserActive();
      const el = stageRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      const cur = targetRef.current;
      const factor = e.deltaY < 0 ? 1.1 : 0.91;
      const nextK = Math.min(1.6, Math.max(0.24, cur.k * factor));
      const wx = (mx - cur.x) / cur.k;
      const wy = (my - cur.y) / cur.k;
      targetRef.current = {
        x: mx - wx * nextK,
        y: my - wy * nextK,
        k: nextK,
      };
      if (focusedHubId && nextK < 0.48) {
        setFocusedHubId(null);
        setSelectedSubId(null);
      }
    },
    [focusedHubId, markUserActive],
  );

  const zoomBy = useCallback(
    (factor: number) => {
      markUserActive();
      const el = stageRef.current;
      const cx = el ? el.clientWidth / 2 : window.innerWidth / 2;
      const cy = el ? el.clientHeight / 2 : window.innerHeight / 2;
      const cur = targetRef.current;
      const nextK = Math.min(1.6, Math.max(0.24, cur.k * factor));
      const wx = (cx - cur.x) / cur.k;
      const wy = (cy - cur.y) / cur.k;
      targetRef.current = {
        x: cx - wx * nextK,
        y: cy - wy * nextK,
        k: nextK,
      };
    },
    [markUserActive],
  );

  // Macro Bézier edges anchored directly on each module's main card
  const macroEdgeGeoms = useMemo(() => {
    return MACRO_EDGES.map((edge: MacroEdgeSpec) => {
      const sHub = hubById.get(edge.source)!;
      const tHub = hubById.get(edge.target)!;
      const sp = getHubSocket(sHub, edge.sSide, edge.sOff ?? 0);
      const tp = getHubSocket(tHub, edge.tSide, edge.tOff ?? 0);
      const geom = buildBezierEdge(
        sp.x,
        sp.y,
        sp.nx,
        sp.ny,
        tp.x,
        tp.y,
        tp.nx,
        tp.ny,
        edge.labelSide ?? -1,
        edge.labelOff ?? 24,
        6,
      );
      return geom ? { edge, ...geom } : null;
    }).filter((item): item is NonNullable<typeof item> => item !== null);
  }, [hubById]);

  // Internal child Bézier edges welded onto sub-node borders
  const childEdgeGeoms = useMemo(() => {
    const out: {
      key: string;
      hubId: HubId;
      edge: ChildEdgeSpec;
      d: string;
      sx: number;
      sy: number;
      tx: number;
      ty: number;
      mx: number;
      my: number;
      lx: number;
      ly: number;
      calloutTransform: string;
      arrowPoints: string;
    }[] = [];
    for (const hub of HUBS) {
      const isExpanded = focusedHubId === hub.id;
      for (const edge of hub.childEdges) {
        const sSub = subById.get(edge.source);
        const tSub = subById.get(edge.target);
        if (!sSub || !tSub) continue;
        const sa = getSubSocket(sSub, edge.sSide, edge.sOff ?? 0, isExpanded);
        const ta = getSubSocket(tSub, edge.tSide, edge.tOff ?? 0, isExpanded);
        const geom = buildBezierEdge(
          sa.x,
          sa.y,
          sa.nx,
          sa.ny,
          ta.x,
          ta.y,
          ta.nx,
          ta.ny,
          edge.labelSide ?? -1,
          edge.labelOff ?? 22,
          5,
        );
        if (geom) {
          out.push({
            key: `${hub.id}-${edge.source}-${edge.target}`,
            hubId: hub.id,
            edge,
            ...geom,
          });
        }
      }
    }
    return out;
  }, [focusedHubId, subById]);

  const questProgress = useMemo(() => {
    if (activeQuest === 'free') return 0;
    const q = QUESTS.find((item) => item.id === activeQuest);
    if (!q) return 0;
    return (questStepIdx + 1) / q.steps.length;
  }, [activeQuest, questStepIdx]);

  const liveAgentStatus = useMemo(() => {
    const firstAgent = SWARM_AGENTS[0];
    const wp = firstAgent.waypoints[swarmIndices[0] ?? 0];
    return `Agent · ${wp.action}`;
  }, [swarmIndices]);

  const selTagText = activeSub ? activeSub.title : activeHub.title;
  const selCoordsText = focusedHubId ? '点击组件听解说 · Esc 返回全景' : '双击或点子组件展开细节';

  return (
    <SiteMotion features={domMax}>
      <div
        ref={stageRef}
        className={`archmap-stage${focusedHubId ? ' is-lod1' : ''}`}
        onPointerDown={onStagePointerDown}
        onPointerMove={onStagePointerMove}
        onPointerUp={onStagePointerUp}
        onPointerCancel={onStagePointerUp}
        onWheel={onStageWheel}
      >
        {/* Subtle drafting grid background */}
        <div
          className="archmap-grid-bg"
          aria-hidden="true"
          style={{
            transform: `translate3d(${((cam.x - 600) * 0.12).toFixed(1)}px, ${((cam.y - 360) * 0.12).toFixed(1)}px, 0)`,
          }}
        />

        {/* Top Breadcrumb HUD (cleared past SiteHeader quick-nav) */}
        <header className="archmap-hud-top">
          <div className="archmap-crumb">
            <button
              type="button"
              className={`archmap-crumb__btn${!focusedHubId ? ' is-active' : ''}`}
              onClick={() => fitView(false)}
            >
              架构全景
            </button>
            {focusedHubId && (
              <>
                <span className="archmap-crumb__sep">/</span>
                <span className="archmap-crumb__cur">{hubById.get(focusedHubId)?.title}</span>
                {activeSub && (
                  <>
                    <span className="archmap-crumb__sep">/</span>
                    <span className="archmap-crumb__sub">{activeSub.title}</span>
                  </>
                )}
              </>
            )}
          </div>
          <p className="archmap-hud-hint">
            拖拽平移 · 滚轮缩放 · 点击任意模块听诺姆解说
          </p>
        </header>

        {/* Unified World Root (ZERO mouse parallax — rock steady base map!) */}
        <div
          className="archmap-world"
          style={{
            transform: `translate3d(${cam.x.toFixed(2)}px, ${cam.y.toFixed(2)}px, 0) scale(${cam.k.toFixed(4)})`,
          }}
        >
          {/* Layer 1: Ambient Canvas Writing */}
          <div className="world-layer world-layer--ambient" aria-hidden="true">
            {HUBS.map((hub, hIdx) => {
              const isDimmed = focusedHubId !== null && focusedHubId !== hub.id;
              const activeLineIdx =
                Math.floor((ambientStep + hIdx * 5) / 12) % hub.ambient.lines.length;
              return (
                <div
                  key={hub.id}
                  className={`archmap-ambient${isDimmed ? ' is-dimmed' : ''}`}
                  style={{
                    left: hub.ambient.x,
                    top: hub.ambient.y,
                    ['--zone-accent' as string]: hub.accent,
                  }}
                >
                  <span className="archmap-ambient__kicker">{hub.ambient.kicker}</span>
                  {hub.ambient.accentFork && (
                    <svg className="archmap-ambient__fork" width="142" height="24" viewBox="0 0 142 24">
                      <path
                        d="M 2 12 L 54 12 C 74 12, 78 4, 102 4 L 138 4 M 54 12 C 74 12, 78 20, 102 20 L 128 20"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.1"
                        strokeDasharray="3 3"
                      />
                      <rect x="0" y="10" width="4" height="4" fill="currentColor" />
                      <rect x="136" y="2" width="4" height="4" fill="currentColor" />
                      <rect x="126" y="18" width="4" height="4" fill="currentColor" />
                    </svg>
                  )}
                  <div className="archmap-ambient__lines">
                    {hub.ambient.lines.map((line, lIdx) => (
                      <div
                        key={line}
                        className={`archmap-ambient__line${lIdx === activeLineIdx ? ' is-writing' : ''}`}
                      >
                        {line}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Layer 2: Continuous Unbroken Bézier Curves + Arrowheads + Drafting Ticks */}
          <svg className="world-svg world-svg--edges" width="1" height="1" aria-hidden="true">
            {macroEdgeGeoms.map(({ edge, d, arrowPoints, mx, my, lx, ly }) => {
              const sHub = hubById.get(edge.source)!;
              const tHub = hubById.get(edge.target)!;
              const active =
                !focusedHubId &&
                (selectedHubId === edge.source ||
                  selectedHubId === edge.target ||
                  hoveredId === edge.source ||
                  hoveredId === edge.target ||
                  sHub.children.some((c) => c.id === hoveredId) ||
                  tHub.children.some((c) => c.id === hoveredId));
              const dimmed = focusedHubId !== null;
              return (
                <g
                  key={edge.id}
                  className={`edge-group${active ? ' is-active' : ''}${dimmed ? ' is-dimmed' : ''}`}
                >
                  <path
                    className={`edge-path${edge.dashed ? ' is-dashed' : ''}${active ? ' is-active' : ''}`}
                    d={d}
                  />
                  <polygon
                    className={`edge-arrow${active ? ' is-active' : ''}`}
                    points={arrowPoints}
                  />
                  {!focusedHubId && (
                    <>
                      <line className="callout-tick" x1={mx} y1={my} x2={lx} y2={ly} />
                      <rect className="callout-anchor" x={mx - 2} y={my - 2} width="4" height="4" />
                    </>
                  )}
                </g>
              );
            })}

            {childEdgeGeoms.map(({ key, hubId, edge, d, arrowPoints, mx, my, lx, ly }) => {
              const isFocusedHub = focusedHubId === hubId;
              const otherFocused = focusedHubId !== null && focusedHubId !== hubId;
              if (otherFocused) return null;
              const active =
                isFocusedHub &&
                (selectedSubId === edge.source ||
                  selectedSubId === edge.target ||
                  hoveredId === edge.source ||
                  hoveredId === edge.target);
              return (
                <g
                  key={key}
                  className={`edge-group edge-group--child${isFocusedHub ? ' is-focused' : ''}${active ? ' is-active' : ''}`}
                >
                  <path
                    className={`edge-path${edge.dashed ? ' is-dashed' : ''}${active ? ' is-active' : ''}`}
                    d={d}
                  />
                  <polygon
                    className={`edge-arrow${active ? ' is-active' : ''}`}
                    points={arrowPoints}
                  />
                  {isFocusedHub && (
                    <>
                      <line className="callout-tick" x1={mx} y1={my} x2={lx} y2={ly} />
                      <rect className="callout-anchor" x={mx - 2} y={my - 2} width="4" height="4" />
                    </>
                  )}
                </g>
              );
            })}
          </svg>

          {/* Layer 3: Non-Occluding Transparent Offset Edge Callouts */}
          <div className="world-layer world-layer--callouts" aria-hidden="true">
            {!focusedHubId &&
              macroEdgeGeoms.map(({ edge, lx, ly, calloutTransform }) => {
                const active = selectedHubId === edge.source || selectedHubId === edge.target;
                return (
                  <div
                    key={edge.id}
                    className={`edge-callout${active ? ' is-active' : ''}`}
                    style={{ left: lx, top: ly, transform: calloutTransform }}
                  >
                    {edge.proto && (
                      <span
                        className={`edge-callout__proto${edge.protoTone ? ` edge-callout__proto--${edge.protoTone}` : ''}`}
                      >
                        {edge.proto}
                      </span>
                    )}
                    <span>{edge.label}</span>
                    {edge.dir && <span className="edge-callout__dir">{edge.dir}</span>}
                  </div>
                );
              })}

            {childEdgeGeoms.map(({ key, hubId, edge, lx, ly, calloutTransform }) => {
              if (focusedHubId !== hubId) return null;
              const active =
                selectedSubId === edge.source ||
                selectedSubId === edge.target ||
                hoveredId === edge.source ||
                hoveredId === edge.target;
              return (
                <div
                  key={key}
                  className={`edge-callout${active ? ' is-active' : ''}`}
                  style={{ left: lx, top: ly, transform: calloutTransform }}
                >
                  {edge.proto && (
                    <span
                      className={`edge-callout__proto${edge.protoTone ? ` edge-callout__proto--${edge.protoTone}` : ''}`}
                    >
                      {edge.proto}
                    </span>
                  )}
                  <span>{edge.label}</span>
                  {edge.dir && <span className="edge-callout__dir">{edge.dir}</span>}
                </div>
              );
            })}
          </div>

          {/* Layer 4: 5 Distinct V8 Multi-Layer Macro Cards (Center-Origin + Offset Backplates!) */}
          <div className="world-layer world-layer--nodes">
            {HUBS.map((hub) => {
              const isSelected = !focusedHubId && selectedHubId === hub.id && !selectedSubId;
              const isSelfFocused = focusedHubId === hub.id;
              const isOtherFocused = focusedHubId !== null && focusedHubId !== hub.id;
              const cardStyle = {
                width: `${hub.w}px`,
                transform: `translate3d(${(hub.x - hub.w / 2).toFixed(1)}px, ${(hub.y - hub.h / 2).toFixed(1)}px, 0)`,
                ['--node-accent' as string]: hub.accent,
              };

              return (
                <article
                  key={hub.id}
                  className={`arch-node node--${hub.variant}${isSelected ? ' is-selected' : ''}${isSelfFocused ? ' is-receded' : ''}${isOtherFocused ? ' is-dimmed' : ''}`}
                  style={cardStyle}
                  onPointerEnter={() => setHoveredId(hub.id)}
                  onPointerLeave={() => setHoveredId((prev) => (prev === hub.id ? null : prev))}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleSelectHub(hub, false);
                  }}
                  onDoubleClick={(e) => {
                    e.stopPropagation();
                    handleSelectHub(hub, true);
                  }}
                >
                  {hub.variant !== 'gate' && <div className="arch-backplate" aria-hidden="true" />}

                  {hub.variant === 'hero' && (
                    <>
                      <div className="node--hero__media">
                        <img src={hub.img} alt="" draggable={false} />
                      </div>
                      <div className="node--hero__body">
                        <h3 className="n-title">{hub.title}</h3>
                        <p className="n-desc">{hub.brief}</p>
                        <div className="node--hero__hls">
                          <span className="hl hl--lore">世界书主动检索</span>
                          <span className="hl hl--thought">Agent 双轨</span>
                          <span className="hl hl--reply">Trace 观测</span>
                        </div>
                        <div className="node--hero__foot">
                          <span className="n-meta">{hub.children.length} 个内部引擎</span>
                          <span className="n-lod-cue">拆开看看 ↗</span>
                        </div>
                      </div>
                    </>
                  )}

                  {hub.variant === 'portrait' && (
                    <>
                      <div className="node--portrait__art">
                        <img src={hub.img} alt="" draggable={false} />
                      </div>
                      <div className="node--portrait__body">
                        <h3 className="n-title">{hub.title}</h3>
                        <p className="n-desc">{hub.brief}</p>
                        <div className="node--portrait__hls">
                          <span className="hl hl--lore">tRPC</span>
                          <span className="hl hl--trigger">v3 角色包</span>
                        </div>
                        <div className="node--portrait__foot">
                          <span className="n-meta">{hub.children.length} 模块</span>
                          <span className="n-lod-cue">拆开 ↗</span>
                        </div>
                      </div>
                    </>
                  )}

                  {hub.variant === 'foundation' && (
                    <>
                      <div className="node--foundation__stamp" aria-hidden="true">
                        <img src={hub.img} alt="" draggable={false} />
                      </div>
                      <div>
                        <h3 className="n-title">{hub.title}</h3>
                        <p className="n-desc">{hub.brief}</p>
                      </div>
                      <div className="node--foundation__ledger">
                        <span>SQLite · 事实源</span>
                        <span>Blob · SHA-256</span>
                        <span>Keyring · 密钥环</span>
                        <span className="n-lod-cue">拆开看看 ↗</span>
                      </div>
                    </>
                  )}

                  {hub.variant === 'sticker' && (
                    <>
                      <img className="node--sticker__nom" src={hub.img} alt="" draggable={false} />
                      <h3 className="n-title">{hub.title}</h3>
                      <p className="n-desc">{hub.brief}</p>
                      <div className="node--sticker__foot">
                        <span className="n-meta">{hub.children.length} 机制</span>
                        <span className="n-lod-cue">拆开 ↗</span>
                      </div>
                    </>
                  )}

                  {hub.variant === 'gate' && (
                    <>
                      <h3 className="n-title">{hub.title}</h3>
                      <p className="n-desc">{hub.brief}</p>
                      <div className="node--gate__strip">
                        <img src={hub.img} alt="" draggable={false} />
                      </div>
                      <div className="node--gate__foot">
                        <span className="n-meta">本地数据库零暴露</span>
                        <span className="n-lod-cue">拆开 ↗</span>
                      </div>
                    </>
                  )}
                </article>
              );
            })}

            {/* 15 Organically Staggered Sub-Nodes at Exact 1:1 World Center Coordinates */}
            {HUBS.map((hub) =>
              hub.children.map((sub) => {
                const Icon = SUB_ICONS[sub.icon];
                const isExpanded = focusedHubId === hub.id;
                const isOtherFocused = focusedHubId !== null && focusedHubId !== hub.id;
                const isSelected = selectedSubId === sub.id;
                const scale = isExpanded ? 1 : 0.9;
                const curH = isExpanded ? SUB_FULL_H : SUB_COMPACT_H;
                const mod =
                  sub.variant === 'primary'
                    ? ' sub-node--primary'
                    : sub.variant === 'gate'
                      ? ' sub-node--gate'
                      : '';

                return (
                  <article
                    key={sub.id}
                    className={`arch-node sub-node${mod}${isExpanded ? ' is-lod1' : ''}${isSelected ? ' is-selected' : ''}${isOtherFocused ? ' is-dimmed' : ''}`}
                    style={{
                      width: `${sub.w}px`,
                      transform: `translate3d(${(sub.wx - sub.w / 2).toFixed(1)}px, ${(sub.wy - curH / 2).toFixed(1)}px, 0) scale(${scale})`,
                      ['--node-accent' as string]: hub.accent,
                    }}
                    onPointerEnter={() => setHoveredId(sub.id)}
                    onPointerLeave={() => setHoveredId((prev) => (prev === sub.id ? null : prev))}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSelectSub(sub);
                    }}
                  >
                    <div className="arch-backplate arch-backplate--sub" aria-hidden="true" />
                    <div className="sub-head">
                      <span className="sub-icon" aria-hidden="true">
                        <Icon size={12} strokeWidth={1.8} />
                      </span>
                      <h3 className="n-title">{sub.title}</h3>
                    </div>
                    <div className="sub-mech">{sub.mech}</div>
                    {isExpanded && (
                      <div className="sub-detail">
                        <p className="n-desc">{sub.brief}</p>
                        <div className="sub-detail__hls">
                          {sub.tags.map(([label, cls]) => (
                            <span key={label} className={`hl ${cls}`}>
                              {label}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </article>
                );
              }),
            )}
          </div>

          {/* Layer 5: Top-Layer Machined 0px Square Socket Terminals (Housing + Core) */}
          <svg className="world-svg world-svg--ports" width="1" height="1" aria-hidden="true">
            {macroEdgeGeoms.map(({ edge, sx, sy, tx, ty }) => {
              const active = !focusedHubId && (selectedHubId === edge.source || selectedHubId === edge.target);
              const dimmed = focusedHubId !== null;
              return (
                <g key={edge.id} className={dimmed ? 'is-dimmed' : undefined}>
                  <g className={`port-group${active ? ' is-active' : ''}`} transform={`translate(${sx}, ${sy})`}>
                    <rect className="port-housing" x="-5" y="-5" width="10" height="10" />
                    <rect className="port-core" x="-1.8" y="-1.8" width="3.6" height="3.6" />
                  </g>
                  <g className={`port-group${active ? ' is-active' : ''}`} transform={`translate(${tx}, ${ty})`}>
                    <rect className="port-housing" x="-5" y="-5" width="10" height="10" />
                    <rect className="port-core" x="-1.8" y="-1.8" width="3.6" height="3.6" />
                  </g>
                </g>
              );
            })}

            {childEdgeGeoms.map(({ key, hubId, edge, sx, sy, tx, ty }) => {
              if (focusedHubId !== null && focusedHubId !== hubId) return null;
              const active =
                focusedHubId === hubId &&
                (selectedSubId === edge.source || selectedSubId === edge.target);
              return (
                <g key={key} className={focusedHubId === hubId ? undefined : 'port-pair--lod0'}>
                  <g className={`port-group${active ? ' is-active' : ''}`} transform={`translate(${sx}, ${sy})`}>
                    <rect className="port-housing" x="-4" y="-4" width="8" height="8" />
                    <rect className="port-core" x="-1.5" y="-1.5" width="3" height="3" />
                  </g>
                  <g className={`port-group${active ? ' is-active' : ''}`} transform={`translate(${tx}, ${ty})`}>
                    <rect className="port-housing" x="-4" y="-4" width="8" height="8" />
                    <rect className="port-core" x="-1.5" y="-1.5" width="3" height="3" />
                  </g>
                </g>
              );
            })}
          </svg>

          {/* Layer 6: Swarm Computer Use Cursors (fade out immediately on user interaction) */}
          <AnimatePresence>
            {swarmEnabled && userIdle && (
              <m.div
                key="swarm-layer"
                className="archmap-swarm-layer"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.35 }}
                aria-hidden="true"
              >
                {SWARM_AGENTS.map((agent, aIdx) => {
                  const wp = agent.waypoints[swarmIndices[aIdx] ?? 0];
                  return (
                    <m.div
                      key={agent.id}
                      className="archmap-agent-cursor"
                      animate={{ x: wp.x, y: wp.y }}
                      transition={{ duration: 1.65, ease: [0.22, 1, 0.36, 1] }}
                      style={{ ['--agent-color' as string]: agent.color }}
                    >
                      <span key={`${agent.id}-${swarmPing}`} className="archmap-agent-ripple" />
                      <svg className="archmap-agent-pointer" width="16" height="18" viewBox="0 0 16 18">
                        <path
                          d="M1 1 L14 8.5 L8 10.2 L5.8 16.5 Z"
                          fill="var(--agent-color)"
                          stroke="#14181d"
                          strokeWidth="1.2"
                        />
                      </svg>
                      <span className="archmap-agent-pill">
                        <strong>{agent.name}</strong>
                        <span>{wp.action}</span>
                      </span>
                    </m.div>
                  );
                })}
              </m.div>
            )}
          </AnimatePresence>
        </div>

        {/* Dedicated Screen-Space 3D Parallax Selection Frame (EXACT V8 1100px perspective!) */}
        <div className="selection-stage" aria-hidden="true">
          <div className="sel-frame" ref={selFrameRef}>
            <div className="sel-frame__border" />
            <span className="sel-corner sel-corner--tl" />
            <span className="sel-corner sel-corner--tr" />
            <span className="sel-corner sel-corner--bl" />
            <span className="sel-corner sel-corner--br" />
            <span className="sel-tag">{selTagText}</span>
            <span className="sel-coords">{selCoordsText}</span>
          </div>
        </div>

        {/* Bottom Control Rail + Collapsible Agent Live Stage (Collapsed by default!) */}
        <BottomStageDeck
          activeHubId={selectedHubId}
          activeQuest={activeQuest}
          questProgress={questProgress}
          zoom={cam.k}
          swarmEnabled={swarmEnabled}
          liveAgentStatus={liveAgentStatus}
          onSelectQuest={handleSelectQuest}
          onToggleSwarm={() => setSwarmEnabled((v) => !v)}
          onZoomIn={() => zoomBy(1.18)}
          onZoomOut={() => zoomBy(0.84)}
          onFit={() => fitView(false)}
        />

        {/* Top-Hung Disco Elysium Floating Bookmark (Closed initially, pops out on demand!) */}
        <DiscoBookmark
          open={bookmarkOpen}
          hub={activeHub}
          subNode={activeSub}
          tape={tape}
          contractRevealed={contractRevealed}
          usedBanterIds={usedBanterIds}
          globalBanter={GLOBAL_BANTERS[globalBanterIdx]}
          onClose={() => setBookmarkOpen(false)}
          onClearTape={() => { lastTapeKeyRef.current = null; setTape([]); }}
          onExpandHub={(hubId) => {
            const h = hubById.get(hubId);
            if (h) handleSelectHub(h, true);
          }}
          onNextHub={handleNextHub}
          onNextSub={handleNextSub}
          onRevealContract={handleRevealContract}
          onCollapseToMacro={() => fitView(false)}
          onTriggerBanter={handleTriggerBanter}
        />
      </div>
    </SiteMotion>
  );
}
