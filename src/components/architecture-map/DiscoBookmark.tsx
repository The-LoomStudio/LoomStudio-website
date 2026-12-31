import { useEffect, useRef } from 'react';
import { m } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { calc2d6Chance, formatBonus, getModifierSum, type DiceCheckSpec } from '../../lib/dice-check';
import type { BanterSpec, HubSpec, SubNodeSpec } from './spatial-data';

export interface TapeEntry {
  id: number;
  kind: 'action' | 'player' | 'lead' | 'skill' | 'contract';
  title?: string;
  text?: string;
  checkOutcome?: 'pass' | 'fail';
  contract?: Record<string, string>;
  sourceUrl?: string;
}

function CheckPopover({ check }: { check: DiceCheckSpec }) {
  const bonus = getModifierSum(check.modifiers);
  const chance = calc2d6Chance(check.target, bonus);
  return (
    <div className="bm-check-popover" role="tooltip">
      <div className="bm-check-popover__head">
        <span className="bm-check-popover__trait">{check.trait}</span>
        <span className="bm-check-popover__pct">{chance}%</span>
      </div>
      <div className="bm-check-popover__rule">
        2d6 {formatBonus(bonus)} ≥ {check.target} · {check.difficultyLabel}
      </div>
      <ul className="bm-check-popover__mods">
        {check.modifiers.map((mod) => (
          <li key={mod.label} className={mod.value >= 0 ? 'is-pos' : 'is-neg'}>
            <span className="bm-check-popover__val">{formatBonus(mod.value)}</span>
            <span>{mod.label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

interface DiscoBookmarkProps {
  open: boolean;
  hub: HubSpec | null;
  subNode: SubNodeSpec | null;
  tape: TapeEntry[];
  contractRevealed: boolean;
  usedBanterIds: string[];
  globalBanter: BanterSpec;
  onClose: () => void;
  onClearTape: () => void;
  onExpandHub: (hubId: HubSpec['id']) => void;
  onNextHub: () => void;
  onNextSub: () => void;
  onRevealContract: () => void;
  onCollapseToMacro: () => void;
  onTriggerBanter: (banter: BanterSpec, isGlobal: boolean) => void;
}

export function DiscoBookmark({
  open,
  hub,
  subNode,
  tape,
  contractRevealed,
  usedBanterIds,
  globalBanter,
  onClose,
  onClearTape,
  onExpandHub,
  onNextHub,
  onNextSub,
  onRevealContract,
  onCollapseToMacro,
  onTriggerBanter,
}: DiscoBookmarkProps) {
  const tapeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (tapeRef.current) {
      tapeRef.current.scrollTop = tapeRef.current.scrollHeight;
    }
  }, [tape.length, hub?.id, subNode?.id, contractRevealed]);

  const title = subNode ? subNode.title : hub?.title ?? '';
  const eyebrow = subNode
    ? `${hub?.title ?? ''} · 内部组件`
    : hub
      ? `核心模块 · 内含 ${hub.children.length} 个组件`
      : '';
  const plateImg = hub?.img ?? '/images/nom/banners/nom-banner-015.webp';
  const plateMeta = '诺姆';
  const plateBadge = subNode ? '拆开细看' : '架构导览';
  const docLink = subNode ? subNode.docLink : hub?.docLink;
  const stCompare = hub?.stCompare;
  const stCompareUsed = stCompare ? usedBanterIds.includes(stCompare.id) : false;
  const hubBanter = hub?.banter;
  const hubBanterUsed = hubBanter ? usedBanterIds.includes(hubBanter.id) : false;

  let choiceNum = 0;
  const nextNum = () => {
    choiceNum += 1;
    return `${choiceNum}.`;
  };

  return (
    <aside
      className="disco-bookmark"
      data-open={open && Boolean(hub) ? 'true' : 'false'}
      aria-label="诺姆的架构解说"
      aria-hidden={!open || !hub}
    >
      {/* Floating left portrait plate straddling the bookmark spine (never clipped by curtain!) */}
      <div className="bm-plate" aria-hidden="true">
        <img className="bm-plate__img" src={plateImg} alt="" />
        <div className="bm-plate__foot">
          <span className="bm-plate__meta">{plateMeta}</span>
          <span className="bm-plate__lod">{plateBadge}</span>
        </div>
      </div>

      <header className="bm-head">
        <div>
          <span className="bm-head__tag">{eyebrow}</span>
          <h2 className="bm-head__title">{title}</h2>
        </div>
        <button type="button" className="bm-close" onClick={onClose} aria-label="收起解说">
          收起 ✕
        </button>
      </header>

      {/* Authentic Disco Elysium stream: dialogue tape + inline choices flow together! */}
      <div className="bm-tape" ref={tapeRef}>
        {tape.map((entry, index) => {
          const isPast = index < tape.length - 3;
          return (
            <m.div
              key={entry.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: isPast ? 0.42 : 1, y: 0 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className={`tape-entry tape-entry--${entry.kind}${isPast ? ' is-past' : ''}`}
            >
              {entry.kind === 'action' && <span>▸ {entry.text}</span>}
              {entry.kind === 'player' && <p>{entry.text}</p>}
              {entry.kind === 'lead' && (
                <p>
                  <strong className="tape-speaker">诺姆：</strong>
                  {entry.text}
                </p>
              )}
              {entry.kind === 'skill' && (
                <div className={entry.checkOutcome ? `tape-check--${entry.checkOutcome}` : undefined}>
                  <span className="tape-entry__skill-head">{entry.title}</span>
                  {entry.text && <p>{entry.text}</p>}
                </div>
              )}
              {entry.kind === 'contract' && entry.contract && (
                <div className="tape-entry--card">
                  <div className="tape-card__head">
                    <strong>{entry.title} · 开发者技术契约</strong>
                  </div>
                  <dl className="tape-card__kv">
                    {Object.entries(entry.contract).map(([k, v]) => (
                      <div key={k} className="tape-card__row">
                        <dt>{k}</dt>
                        <dd>{v}</dd>
                      </div>
                    ))}
                  </dl>
                  {entry.sourceUrl && (
                    <a
                      className="tape-card__link"
                      href={entry.sourceUrl}
                      target="_blank"
                      rel="noreferrer"
                    >
                      查看 GitHub 源码 <ArrowUpRight size={12} />
                    </a>
                  )}
                </div>
              )}
            </m.div>
          );
        })}

        {hub && (
          <div className="bm-choices-inline">
            <div className="bm-choices">
              {!subNode ? (
                <>
                  <button
                    type="button"
                    className="bm-choice"
                    onClick={() => onExpandHub(hub.id)}
                  >
                    <span className="bm-choice__num">{nextNum()}</span>
                    <span>“拆开看看「{hub.title}」里面那 {hub.children.length} 个组件吧。”</span>
                  </button>
                  {stCompare && !stCompareUsed && (
                    <button
                      type="button"
                      className="bm-choice bm-choice--compare"
                      onClick={() => onTriggerBanter(stCompare, false)}
                    >
                      <span className="bm-choice__num">{nextNum()}</span>
                      <span>{stCompare.choice}</span>
                    </button>
                  )}
                  <button
                    type="button"
                    className="bm-choice bm-choice--secondary"
                    onClick={onNextHub}
                  >
                    <span className="bm-choice__num">{nextNum()}</span>
                    <span>“带我去看看下一个模块。”</span>
                  </button>
                  {docLink && (
                    <a className="bm-choice bm-choice--doc" href={docLink.href}>
                      <span className="bm-choice__num">{nextNum()}</span>
                      <span>
                        “直接去翻文档：{docLink.title}”{' '}
                        <ArrowUpRight size={12} className="bm-choice__ext" />
                      </span>
                    </a>
                  )}
                  {hubBanter && !hubBanterUsed && (
                    <div className="bm-choice-wrap">
                      {hubBanter.check && <CheckPopover check={hubBanter.check} />}
                      <button
                        type="button"
                        className="bm-choice bm-choice--banter"
                        onClick={() => onTriggerBanter(hubBanter, false)}
                      >
                        <span className="bm-choice__num">{nextNum()}</span>
                        <span>
                          {hubBanter.check && (
                            <span className="bm-check-badge">
                              {hubBanter.check.trait} · {calc2d6Chance(hubBanter.check.target, getModifierSum(hubBanter.check.modifiers))}%
                            </span>
                          )}
                          {hubBanter.choice}
                        </span>
                      </button>
                    </div>
                  )}
                  <div className="bm-choice-wrap">
                    {globalBanter.check && <CheckPopover check={globalBanter.check} />}
                    <button
                      type="button"
                      className="bm-choice bm-choice--banter"
                      onClick={() => onTriggerBanter(globalBanter, true)}
                    >
                      <span className="bm-choice__num">{nextNum()}</span>
                      <span>
                        {globalBanter.check && (
                          <span className="bm-check-badge">
                            {globalBanter.check.trait} · {calc2d6Chance(globalBanter.check.target, getModifierSum(globalBanter.check.modifiers))}%
                          </span>
                        )}
                        {globalBanter.choice}
                      </span>
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    className="bm-choice"
                    onClick={onNextSub}
                  >
                    <span className="bm-choice__num">{nextNum()}</span>
                    <span>“顺着线看看旁边的下一个组件。”</span>
                  </button>
                  {stCompare && !stCompareUsed && (
                    <button
                      type="button"
                      className="bm-choice bm-choice--compare"
                      onClick={() => onTriggerBanter(stCompare, false)}
                    >
                      <span className="bm-choice__num">{nextNum()}</span>
                      <span>{stCompare.choice}</span>
                    </button>
                  )}
                  <button
                    type="button"
                    className="bm-choice bm-choice--secondary"
                    disabled={contractRevealed}
                    onClick={onRevealContract}
                  >
                    <span className="bm-choice__num">{nextNum()}</span>
                    <span>
                      {contractRevealed
                        ? '已展开给开发者的技术契约'
                        : '“我是开发者，给我看底层契约和源码路径。”'}
                    </span>
                  </button>
                  {docLink && (
                    <a className="bm-choice bm-choice--doc" href={docLink.href}>
                      <span className="bm-choice__num">{nextNum()}</span>
                      <span>
                        “去读详细教程：{docLink.title}”{' '}
                        <ArrowUpRight size={12} className="bm-choice__ext" />
                      </span>
                    </a>
                  )}
                  <div className="bm-choice-wrap">
                    {globalBanter.check && <CheckPopover check={globalBanter.check} />}
                    <button
                      type="button"
                      className="bm-choice bm-choice--banter"
                      onClick={() => onTriggerBanter(globalBanter, true)}
                    >
                      <span className="bm-choice__num">{nextNum()}</span>
                      <span>
                        {globalBanter.check && (
                          <span className="bm-check-badge">
                            {globalBanter.check.trait} · {calc2d6Chance(globalBanter.check.target, getModifierSum(globalBanter.check.modifiers))}%
                          </span>
                        )}
                        {globalBanter.choice}
                      </span>
                    </button>
                  </div>
                  <button
                    type="button"
                    className="bm-choice bm-choice--secondary"
                    onClick={onCollapseToMacro}
                  >
                    <span className="bm-choice__num">{nextNum()}</span>
                    <span>“退远一点，回到整张架构全景。”</span>
                  </button>
                </>
              )}
            </div>

            {tape.length > 0 && (
              <div className="bm-tape-meta">
                <span>{subNode ? `${hub.title} · 内部组件` : `五大核心模块 · 含 ${hub.children.length} 个组件`}</span>
                <button type="button" onClick={onClearTape}>
                  清空对话
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </aside>
  );
}
