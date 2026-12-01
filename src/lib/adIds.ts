import appSpec from '../../app.spec.json';

/**
 * 광고 지면 ID(adGroupId)는 `app.spec.json`의 `ads.bannerId`·`ads.interstitialId`에 넣는다.
 * 콘솔에서 발급받은 실제 값으로 바꾸기 전의 예시 값(`REPLACE_WITH_…`)은 빈 문자열로 취급해
 * 광고를 요청하지 않는다. 빈 문자열이면 배너·전면 광고 컴포넌트는 아무것도 그리지 않는다.
 *
 * Ad group IDs live in `app.spec.json` (`ads.bannerId`, `ads.interstitialId`).
 * Placeholder values containing `REPLACE_WITH` are treated as unset, so no ad is requested.
 */
export function resolveAdGroupId(value: string | undefined | null): string {
  const id = (value ?? '').trim();
  if (!id || id.includes('REPLACE_WITH')) return '';
  return id;
}

export const BANNER_AD_GROUP_ID = resolveAdGroupId(appSpec.ads.bannerId);
export const INTERSTITIAL_AD_GROUP_ID = resolveAdGroupId(appSpec.ads.interstitialId);
