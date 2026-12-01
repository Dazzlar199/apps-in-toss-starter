import type { ReactNode } from 'react';

/**
 * 결과 공개 직전 광고 제안 시트. `useCliffAd`와 짝이다.
 *
 * 받을 것을 먼저 보여주고, "광고 보고 …"와 "광고 없이 …"를 나란히 둔다. 버튼 문구에 `광고`가
 * 들어가야 "예상하기 어려운 시점 노출" 반려를 피한다. 시스템 confirm 대신 직접 그린다.
 * 색은 값으로 박는다 — 앱마다 CSS 변수 이름이 달라 옮겨 붙이면 글자가 사라진다.
 */
interface AdRewardSheetProps {
  open: boolean;
  eyebrow?: string;
  title: string;
  reward: ReactNode;
  description?: string;
  confirmLabel: string;
  skipLabel?: string;
  accent?: string;
  equalChoiceWeight?: boolean;
  onConfirm: () => void;
  onSkip: () => void;
}

export default function AdRewardSheet({
  open, eyebrow = '완료했어요', title, reward, description, confirmLabel, skipLabel = '광고 없이 닫기',
  accent = '#3182F6', equalChoiceWeight = false, onConfirm, onSkip,
}: AdRewardSheetProps) {
  if (!open) return null;
  return (
    <div
      role="presentation"
      onClick={onSkip}
      style={{ position: 'fixed', inset: 0, zIndex: 1000, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', background: 'rgba(0,0,0,.45)' }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="ad-reward-title"
        onClick={(event) => event.stopPropagation()}
        style={{ width: '100%', maxWidth: 600, background: '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: '22px 20px calc(24px + env(safe-area-inset-bottom))', color: '#191F28' }}
      >
        <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: accent }}>{eyebrow}</p>
        <h2 id="ad-reward-title" style={{ margin: '4px 0 14px', fontSize: 20, fontWeight: 700, lineHeight: 1.35 }}>{title}</h2>
        <div style={{ borderRadius: 16, background: '#F2F4F6', padding: '14px 16px', fontSize: 15, lineHeight: 1.5, color: '#333D4B' }}>{reward}</div>
        {description && <p style={{ margin: '12px 0 0', fontSize: 13, lineHeight: 1.5, color: '#6B7684' }}>{description}</p>}
        <button
          type="button"
          onClick={onConfirm}
          style={{ width: '100%', marginTop: 18, minHeight: equalChoiceWeight ? 52 : undefined, padding: '15px 0', border: equalChoiceWeight ? `1.5px solid ${accent}` : 'none', borderRadius: 14, fontSize: 16, fontWeight: 700, background: equalChoiceWeight ? '#fff' : accent, color: equalChoiceWeight ? accent : '#fff' }}
        >
          {confirmLabel}
        </button>
        <button
          type="button"
          onClick={onSkip}
          style={{ width: '100%', marginTop: 8, minHeight: equalChoiceWeight ? 52 : undefined, padding: equalChoiceWeight ? '15px 0' : '12px 0', border: equalChoiceWeight ? '1.5px solid #D1D6DB' : 'none', borderRadius: 14, fontSize: equalChoiceWeight ? 16 : 15, fontWeight: equalChoiceWeight ? 700 : 600, background: equalChoiceWeight ? '#F2F4F6' : 'transparent', color: '#4E5968' }}
        >
          {skipLabel}
        </button>
      </section>
    </div>
  );
}
