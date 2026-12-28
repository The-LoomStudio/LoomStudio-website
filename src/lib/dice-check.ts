export interface DiceModifier {
  label: string;
  value: number;
}

export interface DiceCheckSpec {
  trait: string;
  difficultyLabel: string;
  target: number;
  modifiers: DiceModifier[];
  failReply: string;
  failAgentLine?: string;
}

export interface DiceRollResult {
  d1: number;
  d2: number;
  diceSum: number;
  bonus: number;
  total: number;
  target: number;
  chance: number;
  passed: boolean;
  crit: 'crit-pass' | 'crit-fail' | null;
}

export function getModifierSum(modifiers: DiceModifier[]): number {
  return modifiers.reduce((acc, m) => acc + m.value, 0);
}

/**
 * Exact 2d6 success percentage (36 equally likely outcomes).
 * Double 1s (1+1) always fail; double 6s (6+6) always succeed -> 3%..97%.
 */
export function calc2d6Chance(target: number, bonus: number): number {
  let wins = 0;
  for (let d1 = 1; d1 <= 6; d1 += 1) {
    for (let d2 = 1; d2 <= 6; d2 += 1) {
      if (d1 === 1 && d2 === 1) continue;
      if ((d1 === 6 && d2 === 6) || d1 + d2 + bonus >= target) {
        wins += 1;
      }
    }
  }
  return Math.round((wins / 36) * 100);
}

export function roll2d6Check(spec: DiceCheckSpec): DiceRollResult {
  const d1 = Math.floor(Math.random() * 6) + 1;
  const d2 = Math.floor(Math.random() * 6) + 1;
  const diceSum = d1 + d2;
  const bonus = getModifierSum(spec.modifiers);
  const total = diceSum + bonus;
  const chance = calc2d6Chance(spec.target, bonus);

  let crit: DiceRollResult['crit'] = null;
  let passed = total >= spec.target;
  if (d1 === 1 && d2 === 1) {
    crit = 'crit-fail';
    passed = false;
  } else if (d1 === 6 && d2 === 6) {
    crit = 'crit-pass';
    passed = true;
  }

  return { d1, d2, diceSum, bonus, total, target: spec.target, chance, passed, crit };
}

export function formatBonus(bonus: number): string {
  if (bonus > 0) return `+${bonus}`;
  if (bonus < 0) return `${bonus}`;
  return '±0';
}

export function formatRollHeader(
  trait: string,
  res: DiceRollResult,
  locale: 'zh-CN' | 'en' | 'ja' | 'ko' = 'zh-CN',
): string {
  const bonusExpr = res.bonus === 0 ? '' : res.bonus > 0 ? ` + ${res.bonus}` : ` - ${Math.abs(res.bonus)}`;
  const cmp = res.passed ? '≥' : '<';
  const rollText = `${res.d1}+${res.d2}${bonusExpr} = ${res.total} ${cmp} ${res.target}`;

  if (locale === 'en') {
    const verdict =
      res.crit === 'crit-pass'
        ? 'CRIT SUCCESS'
        : res.crit === 'crit-fail'
          ? 'CRIT FAILURE'
          : res.passed
            ? 'SUCCESS'
            : 'FAILURE';
    return `[${trait} · ${verdict}] 2d6 (${rollText})`;
  }
  if (locale === 'ja') {
    const verdict =
      res.crit === 'crit-pass'
        ? '大成功'
        : res.crit === 'crit-fail'
          ? '大失敗'
          : res.passed
            ? '成功'
            : '失敗';
    return `【${trait} · ${verdict}】 2d6（${rollText}）`;
  }
  if (locale === 'ko') {
    const verdict =
      res.crit === 'crit-pass'
        ? '대성공'
        : res.crit === 'crit-fail'
          ? '대실패'
          : res.passed
            ? '성공'
            : '실패';
    return `【${trait} · ${verdict}】 2d6 (${rollText})`;
  }

  const verdict =
    res.crit === 'crit-pass'
      ? '检定大成功'
      : res.crit === 'crit-fail'
        ? '检定大失败'
        : res.passed
          ? '检定通过'
          : '检定失败';
  return `【${trait} · ${verdict}】 2d6 掷出 ${rollText}`;
}
