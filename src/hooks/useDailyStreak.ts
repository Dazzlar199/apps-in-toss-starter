import { useCallback, useEffect, useState } from 'react';
import { diffInDays, getKSTDateString } from '../lib/dateUtils';

/**
 * 연속 기록(🔥) 카운터.
 *
 * 마운트는 읽기만 하고 아무것도 기록하지 않는다. 화면을 열었다는 이유로 스트릭이 오르면
 * "며칠 연속 기록했다"가 "며칠 연속 열었다"가 되어 숫자의 의미가 사라진다.
 * 실제 기록 행동(저장·체크·작성)이 끝난 자리에서 `markToday()`를 부른다.
 */

type StreakRecord = { count: number; lastDate: string };

function readRecord(storageKey: string): StreakRecord | null {
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StreakRecord>;
    if (typeof parsed?.count !== 'number' || typeof parsed?.lastDate !== 'string') return null;
    return { count: parsed.count, lastDate: parsed.lastDate };
  } catch {
    return null;
  }
}

export function useDailyStreak(storageKey: string) {
  const [streak, setStreak] = useState(0);
  const [isTodayRecorded, setIsTodayRecorded] = useState(false);

  useEffect(() => {
    const saved = readRecord(storageKey);
    if (!saved) return;
    const gap = diffInDays(saved.lastDate, getKSTDateString());
    // 오늘=이미 기록함, 어제=아직 살아있음, 그 이상=끊김.
    if (gap === 0) {
      setStreak(saved.count);
      setIsTodayRecorded(true);
    } else if (gap === 1) {
      setStreak(saved.count);
    } else {
      setStreak(0);
    }
  }, [storageKey]);

  /** 오늘 기록을 확정한다. 같은 날 여러 번 불러도 한 번만 반영된다. */
  const markToday = useCallback(() => {
    const today = getKSTDateString();
    const saved = readRecord(storageKey);
    if (saved?.lastDate === today) return saved.count;

    const next = saved && diffInDays(saved.lastDate, today) === 1 ? saved.count + 1 : 1;
    try {
      localStorage.setItem(storageKey, JSON.stringify({ count: next, lastDate: today }));
    } catch {
      // 저장 실패해도 화면 상태는 갱신해 사용자 흐름은 끊지 않는다.
    }
    setStreak(next);
    setIsTodayRecorded(true);
    return next;
  }, [storageKey]);

  return { streak, isTodayRecorded, markToday };
}
