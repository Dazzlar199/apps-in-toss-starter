import { useEffect, useState } from 'react';
import { confirmAdNotice, dismissAdNotice, getPendingAdNotice, subscribeAdNotice } from './adNotice';

/**
 * 전면 광고 직전에 뜨는 안내 시트.
 *
 * 시스템 `alert`/`confirm`은 그 자체가 심사 반려 사유라 앱 안에서 직접 그린다.
 * 광고가 뜰 것을 누르기 전에 알 수 있어야 "예상하기 어려운 시점 노출" 반려를 피한다.
 *
 * 색은 CSS 변수가 아니라 값으로 박아 둔다. 앱마다 변수 이름이 달라서, 변수에 기대면
 * 옮겨 붙였을 때 글자가 보이지 않는 시트가 된다.
 */
export default function AdNoticeHost() {
  const [notice, setNotice] = useState(getPendingAdNotice);

  useEffect(() => subscribeAdNotice(setNotice), []);

  if (!notice) return null;

  return (
    <div
      onClick={dismissAdNotice}
      role="presentation"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1000,
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: 'center',
        background: 'rgba(0,0,0,.45)',
      }}
    >
      <div
        onClick={(event) => event.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="ad-notice-title"
        style={{
          width: '100%',
          maxWidth: 600,
          background: '#fff',
          borderTopLeftRadius: 24,
          borderTopRightRadius: 24,
          padding: '20px 20px calc(28px + env(safe-area-inset-bottom))',
        }}
      >
        <h2 id="ad-notice-title" style={{ margin: 0, fontSize: 17, fontWeight: 700, color: '#191F28' }}>
          {notice.copy.title}
        </h2>
        <p style={{ margin: '6px 0 20px', fontSize: 14, lineHeight: 1.5, color: '#6B7684' }}>
          {notice.copy.body}
        </p>
        <div style={{ display: 'flex', gap: 8 }}>
          <button
            onClick={dismissAdNotice}
            style={{
              flex: 1,
              padding: '12px 0',
              borderRadius: 12,
              border: 'none',
              fontSize: 15,
              fontWeight: 600,
              background: '#f2f4f6',
              color: '#4e5968',
            }}
          >
            {notice.copy.dismissLabel}
          </button>
          <button
            onClick={confirmAdNotice}
            style={{
              flex: 1,
              padding: '12px 0',
              borderRadius: 12,
              border: 'none',
              fontSize: 15,
              fontWeight: 600,
              background: '#3182F6',
              color: '#fff',
            }}
          >
            {notice.copy.confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
