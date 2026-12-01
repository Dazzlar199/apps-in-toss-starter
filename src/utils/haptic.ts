/**
 * 탭·조작 순간의 물리적 손맛. iOS 사파리 계열은 `navigator.vibrate`를 지원하지 않으므로
 * 있으면 쓰고 없으면 조용히 넘어간다 — 진동은 어디까지나 보조 피드백이고,
 * 이것 없이도 화면만으로 상태를 알 수 있어야 한다.
 */

function canVibrate(): boolean {
  return typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function';
}

function fire(pattern: number | number[]): void {
  if (!canVibrate()) return;
  try {
    navigator.vibrate(pattern);
  } catch {
    // 사용자 제스처 없이 호출되면 브라우저가 막는다. 무시해도 되는 실패다.
  }
}

export const TossHaptic = {
  /** 칩·토글처럼 값이 바뀌는 순간. */
  selection: () => fire(8),
  /** 버튼 탭. */
  impact: (style: 'light' | 'medium' | 'heavy' = 'medium') =>
    fire(style === 'light' ? 15 : style === 'heavy' ? 40 : 25),
  /** 저장·달성처럼 결과가 확정된 순간. */
  success: () => fire([15, 60, 25]),
  /** 한도 초과 등 되돌아봐야 하는 상태. */
  warning: () => fire([30, 40, 30, 40]),
};
