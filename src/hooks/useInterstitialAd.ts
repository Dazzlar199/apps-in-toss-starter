import { useCallback, useEffect, useRef, useState } from 'react';
import { isMinVersionSupported, loadFullScreenAd, showFullScreenAd } from '@apps-in-toss/web-framework';
import { INTERSTITIAL_AD_GROUP_ID } from '../lib/adIds';

export function useInterstitialAd() {
  const loaded = useRef(false);
  const shown = useRef(false);
  const disposer = useRef<(() => void) | null>(null);
  const showDisposer = useRef<(() => void) | null>(null);
  const [isReady, setIsReady] = useState(false);
  const adGroupId = INTERSTITIAL_AD_GROUP_ID;
  const load = useCallback(() => {
    if (!adGroupId || shown.current || loaded.current) return;
    try {
      if (!isMinVersionSupported({ android: '5.247.0', ios: '5.247.0' }) || !loadFullScreenAd.isSupported()) return;
      disposer.current?.();
      disposer.current = loadFullScreenAd({ options: { adGroupId }, onEvent: (event) => { if (event.type === 'loaded') { loaded.current = true; setIsReady(true); } }, onError: () => { loaded.current = false; setIsReady(false); } });
    } catch { loaded.current = false; setIsReady(false); }
  }, [adGroupId]);
  useEffect(() => { load(); return () => { disposer.current?.(); showDisposer.current?.(); }; }, [load]);
  const showIfLoaded = useCallback((onFinished?: () => void) => {
    if (!loaded.current || shown.current) { onFinished?.(); return false; }
    let finished = false;
    let cleanup: (() => void) | null = null;
    const finish = () => {
      if (finished) return;
      finished = true;
      cleanup?.();
      showDisposer.current = null;
      onFinished?.();
    };
    loaded.current = false;
    shown.current = true;
    setIsReady(false);
    try {
      if (!showFullScreenAd.isSupported()) { finish(); return false; }
      disposer.current?.();
      disposer.current = null;
      cleanup = showFullScreenAd({
        options: { adGroupId },
        onEvent: (event) => { if (event.type === 'dismissed' || event.type === 'failedToShow') finish(); },
        onError: finish,
      });
      if (finished) cleanup();
      else showDisposer.current = cleanup;
      return true;
    } catch { finish(); return false; }
  }, [adGroupId]);
  return { showIfLoaded, isReady };
}
