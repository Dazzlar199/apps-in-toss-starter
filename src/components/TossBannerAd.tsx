import { useEffect, useRef, useState } from 'react';
import { isMinVersionSupported, TossAds } from '@apps-in-toss/web-framework';
import { BANNER_AD_GROUP_ID } from '../lib/adIds';

export default function TossBannerAd({ adGroupId = BANNER_AD_GROUP_ID }: { adGroupId?: string }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (!adGroupId) return;
    try {
      if (!isMinVersionSupported({ android: '5.241.0', ios: '5.241.0' }) || !TossAds.initialize.isSupported()) return;
      TossAds.initialize({ callbacks: { onInitialized: () => setReady(true), onInitializationFailed: () => setReady(false) } });
    } catch { setReady(false); }
  }, [adGroupId]);
  useEffect(() => {
    if (!ready || !containerRef.current || !TossAds.attachBanner.isSupported()) return;
    const attached = TossAds.attachBanner(adGroupId, containerRef.current, { theme: 'light', tone: 'blackAndWhite', variant: 'expanded' });
    return () => attached.destroy();
  }, [adGroupId, ready]);
  if (!adGroupId || !ready) return null;
  return <section aria-label="광고" style={{ width: '100%', marginTop: 20 }}><div ref={containerRef} style={{ width: '100%', minHeight: 96 }} /></section>;
}
