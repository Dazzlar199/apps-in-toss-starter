import { useCallback, useEffect, useRef, useState } from 'react';
import { isMinVersionSupported, loadFullScreenAd, showFullScreenAd } from '@apps-in-toss/web-framework';
import { INTERSTITIAL_AD_GROUP_ID } from '../lib/adIds';

/**
 * 결과 공개 순간(클리프행어) 전면 광고. 사용자가 결과를 막 얻은 순간, 스스로 고른 경우에만 띄운다.
 *
 * - 사용자가 `AdRewardSheet`에서 "광고 보고 …"를 고를 때만 띄운다. 옆에는 항상 "광고 없이 …".
 * - 광고 경로에만 붙는 보상이 있어야 한다. 핵심 기능은 광고 없이도 끝까지 된다.
 * - 세션당 최대 3회, 직전 노출 뒤 3분 간격. 닫히면 다음 광고를 다시 불러온다.
 * - 일반 cliff ad는 사용자가 광고를 고른 뒤 이어서 진행한다.
 * - 실제 rewarded 지면은 `requireEarnedReward`를 켜고 `userEarnedReward` 이벤트 뒤에만 보상을 준다.
 */
const session = { shown: 0, lastAt: 0 };
const SESSION_MAX = 3;
const GAP_MS = 3 * 60 * 1000;

function supported() {
  try {
    return isMinVersionSupported({ android: '5.247.0', ios: '5.247.0' })
      && loadFullScreenAd.isSupported() && showFullScreenAd.isSupported();
  } catch {
    return false;
  }
}

interface UseCliffAdOptions {
  /** REWARDED 지면에서 SDK가 시청 완료를 확인한 경우에만 결과를 true로 전달한다. */
  requireEarnedReward?: boolean;
}

export type CliffAdOutcome = 'rewarded' | 'dismissed' | 'failed';

export function useCliffAd(
  adGroupId: string = INTERSTITIAL_AD_GROUP_ID,
  options: UseCliffAdOptions = {},
) {
  const requireEarnedReward = options.requireEarnedReward === true;
  const loadedRef = useRef(false);
  const loadDisposer = useRef<(() => void) | null>(null);
  const showDisposer = useRef<(() => void) | null>(null);
  const mountedRef = useRef(false);
  const cancelShowRef = useRef<(() => void) | null>(null);
  const [ready, setReady] = useState(false);

  const load = useCallback(() => {
    if (!mountedRef.current || !adGroupId || loadedRef.current || !supported()) return;
    try {
      loadDisposer.current?.();
      loadDisposer.current = loadFullScreenAd({
        options: { adGroupId },
        onEvent: (event) => {
          if (!mountedRef.current) return;
          if (event.type === 'loaded') { loadedRef.current = true; setReady(true); }
        },
        onError: () => {
          if (!mountedRef.current) return;
          loadedRef.current = false;
          setReady(false);
        },
      });
    } catch {
      if (!mountedRef.current) return;
      loadedRef.current = false;
      setReady(false);
    }
  }, [adGroupId]);

  useEffect(() => {
    mountedRef.current = true;
    load();
    return () => {
      mountedRef.current = false;
      cancelShowRef.current?.();
      cancelShowRef.current = null;
      loadDisposer.current?.();
      loadDisposer.current = null;
      showDisposer.current?.();
      showDisposer.current = null;
    };
  }, [load]);

  /** 지금 광고 제안 시트를 띄워도 되는가. false면 시트 없이 바로 진행한다. */
  const canCliff = useCallback(() => loadedRef.current
    && session.shown < SESSION_MAX
    && Date.now() - session.lastAt >= GAP_MS, []);

  /** 광고 결과를 구분해 전달한다. 실제 노출이 없었던 실패는 세션 횟수를 소모하지 않는다. */
  const showOutcome = useCallback((onClose: (outcome: CliffAdOutcome) => void) => {
    if (cancelShowRef.current) {
      onClose('failed');
      return;
    }
    let done = false;
    let impressed = false;
    let earnedReward = false;
    let closeNotified = false;
    let showReturned = false;
    let finishPending: CliffAdOutcome | null = null;
    let sessionCounted = false;
    const notifyClose = (outcome: CliffAdOutcome) => {
      if (closeNotified) return;
      closeNotified = true;
      onClose(outcome);
    };
    const finish = (fallbackOutcome: CliffAdOutcome) => {
      if (!showReturned) {
        finishPending = fallbackOutcome;
        return;
      }
      if (done) return;
      done = true;
      showDisposer.current?.();
      showDisposer.current = null;
      cancelShowRef.current = null;
      if (mountedRef.current) {
        notifyClose(earnedReward ? 'rewarded' : impressed && fallbackOutcome === 'dismissed' ? 'dismissed' : 'failed');
        load();
      }
    };
    const cancel = () => {
      if (done) return;
      done = true;
      showDisposer.current?.();
      showDisposer.current = null;
      cancelShowRef.current = null;
    };
    cancelShowRef.current = cancel;
    if (!loadedRef.current || !supported()
      || session.shown >= SESSION_MAX
      || Date.now() - session.lastAt < GAP_MS) {
      showReturned = true;
      finish('failed');
      return;
    }
    loadedRef.current = false;
    if (mountedRef.current) setReady(false);
    try {
      const dispose = showFullScreenAd({
        options: { adGroupId },
        onEvent: (event) => {
          if (done || !mountedRef.current) return;
          if (event.type === 'userEarnedReward' && requireEarnedReward) {
            earnedReward = true;
          }
          if (event.type === 'show' || event.type === 'impression') {
            impressed = true;
            if (!sessionCounted) {
              sessionCounted = true;
              session.shown += 1;
              session.lastAt = Date.now();
            }
          }
          if (event.type === 'dismissed') finish('dismissed');
          if (event.type === 'failedToShow') finish('failed');
        },
        onError: () => finish('failed'),
      });
      showReturned = true;
      if (done) {
        dispose?.();
        return;
      }
      showDisposer.current = dispose;
      if (finishPending) finish(finishPending);
    } catch {
      showReturned = true;
      finish('failed');
    }
  }, [adGroupId, load, requireEarnedReward]);

  /** 기존 boolean API를 유지한다. REWARDED 지면은 userEarnedReward만 true로 반환한다. */
  const show = useCallback((onClose: (watched: boolean) => void) => {
    showOutcome((outcome) => onClose(requireEarnedReward ? outcome === 'rewarded' : outcome !== 'failed'));
  }, [requireEarnedReward, showOutcome]);

  /** `useInterstitialAd` 자리에 그대로 끼우는 별칭. 기존 호출부는 import만 바꾸면 된다. */
  const showIfLoaded = useCallback((onFinished?: () => void) => show(() => onFinished?.()), [show]);

  return { canCliff, show, showOutcome, ready, canRequestOnce: canCliff, showIfLoaded };
}
