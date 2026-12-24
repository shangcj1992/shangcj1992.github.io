export type ArrivalStage = 'countdown' | 'today' | 'arrived';

export interface ArrivalSnapshot {
  stage: ArrivalStage;
  isPreview: boolean;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  progressPercent: number;
  headline: string;
  subline: string;
  trainTip: string;
}

export const DEPARTURE_TIME_MS = new Date('2026-12-29T10:48:00+08:00').getTime();
export const ARRIVAL_TARGET_MS = new Date('2026-12-29T12:06:00+08:00').getTime();
export const ARRIVAL_DAY_START_MS = new Date('2026-12-29T00:00:00+08:00').getTime();
export const JOURNEY_START_MS = new Date('2026-12-24T00:00:00+08:00').getTime();

export function readStageOverrideFromUrl(): ArrivalStage | undefined {
  let searchStr = window.location.search;
  if (!searchStr) {
    const hash = window.location.hash;
    const hashQueryIdx = hash.indexOf('?');
    if (hashQueryIdx >= 0) {
      searchStr = hash.slice(hashQueryIdx);
    }
  }
  if (!searchStr) return undefined;

  const params = new URLSearchParams(searchStr);
  const raw = params.get('stage');
  if (raw === 'countdown' || raw === 'today' || raw === 'arrived') {
    return raw;
  }
  return undefined;
}

function getEffectiveNowMs(realNowMs: number, stageOverride?: ArrivalStage): { nowMs: number; isPreview: boolean } {
  if (!stageOverride) {
    return { nowMs: realNowMs, isPreview: false };
  }
  if (stageOverride === 'today') {
    return {
      nowMs: new Date('2026-12-29T11:24:30+08:00').getTime(),
      isPreview: true,
    };
  }
  if (stageOverride === 'arrived') {
    return {
      nowMs: new Date('2026-12-29T12:14:30+08:00').getTime(),
      isPreview: true,
    };
  }
  return {
    nowMs: Math.min(realNowMs, new Date('2026-12-25T16:40:12+08:00').getTime()),
    isPreview: true,
  };
}

function splitDuration(ms: number) {
  const safe = Math.max(0, ms);
  const days = Math.floor(safe / (1000 * 60 * 60 * 24));
  const hours = Math.floor((safe / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((safe / (1000 * 60)) % 60);
  const seconds = Math.floor((safe / 1000) % 60);
  return { days, hours, minutes, seconds };
}

export function getArrivalSnapshot(realNowMs: number, stageOverride?: ArrivalStage): ArrivalSnapshot {
  const { nowMs, isPreview } = getEffectiveNowMs(realNowMs, stageOverride);
  const totalSpan = Math.max(1, ARRIVAL_TARGET_MS - JOURNEY_START_MS);
  const rawProgress = ((nowMs - JOURNEY_START_MS) / totalSpan) * 100;
  const progressPercent = Math.min(100, Math.max(4, Number(rawProgress.toFixed(1))));

  if (nowMs >= ARRIVAL_TARGET_MS) {
    const elapsed = splitDuration(nowMs - ARRIVAL_TARGET_MS);
    return {
      stage: 'arrived',
      isPreview,
      ...elapsed,
      progressPercent: 100,
      headline: '终点站「我的怀抱」已到达',
      subline: 'T1556 顺利靠站 · 欢迎琪琪宝贝回家',
      trainTip: '一路辛苦啦，剩下的冬天都由我来暖着你。',
    };
  }

  const remaining = splitDuration(ARRIVAL_TARGET_MS - nowMs);

  if (nowMs >= ARRIVAL_DAY_START_MS) {
    const hasDeparted = nowMs >= DEPARTURE_TIME_MS;
    return {
      stage: 'today',
      isPreview,
      ...remaining,
      progressPercent,
      headline: hasDeparted ? 'T1556 行驶中 · 奔赴我的怀抱' : '就是今天 · T1556 即将启程',
      subline: hasDeparted
        ? '10:48 已发车 · 12:06 抵达我的怀抱'
        : '今日 10:48 发车 · 12:06 抵达我的怀抱',
      trainTip: hasDeparted
        ? '窗外风景向后退，我正在张开双臂等你扑进我的怀抱啦！'
        : '出门别忘了检查身份证和外套，车厢里暖和但也别着凉。',
    };
  }

  let trainTip = '铁轨一米一米把你带进我的怀抱，路上记得多喝温水、好好休息。';
  if (remaining.days <= 1) {
    trainTip = '明天 10:48 就能坐上 T1556 奔向我的怀抱啦，今晚早点睡，明天见！';
  } else if (remaining.days === 2) {
    trainTip = '倒数两天多啦，行李慢慢收拾就好，别落下小东西。';
  }

  return {
    stage: 'countdown',
    isPreview,
    ...remaining,
    progressPercent,
    headline: 'T1556 归途专列 · 距抵达我的怀抱还有',
    subline: '2026.12.29 10:48 发车 · 12:06 抵达我的怀抱',
    trainTip,
  };
}
