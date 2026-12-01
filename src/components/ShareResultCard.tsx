import { useState } from 'react';
import { createReceiptImage, type ReceiptCard } from '../utils/cardGenerator';
import { TossHaptic } from '../utils/haptic';

/**
 * 결과 화면 하단에 붙이는 공유 카드 버튼.
 *
 * 텍스트 링크는 단톡방에서 돌지 않는다. 이미지가 돌아야 공유가 실제로 일어나므로
 * 캔버스로 카드를 굽고 기기에 저장한다. 카드 내용은 앱마다 다르므로 `card`로 받는다.
 *
 * 결과가 확정된 뒤에만 노출한다 — 결과를 보기 전에 공유 버튼을 두면 누를 이유가 없다.
 * 스타일은 인라인이다. 앱마다 CSS 체계가 달라 클래스에 기대면 그대로 깨진다.
 */
type Props = {
  card: ReceiptCard;
  /** 확장자 없는 파일명. 예: `my-mini-app-2026-09-04` */
  fileName: string;
  label?: string;
};

const BUTTON: React.CSSProperties = {
  width: '100%',
  padding: '15px',
  color: '#FFFFFF',
  fontSize: '15px',
  fontWeight: 800,
  background: '#3182F6',
  border: 0,
  borderRadius: '14px',
  cursor: 'pointer',
};

export default function ShareResultCard({ card, fileName, label = '결과 카드 이미지 만들기' }: Props) {
  const [preview, setPreview] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  const build = async () => {
    if (busy) return;
    setBusy(true);
    setMessage('');
    TossHaptic.selection();
    try {
      const dataUrl = await createReceiptImage(card);
      setPreview(dataUrl);
      // 미리보기를 먼저 보여준다. 뭐가 저장되는지 모르는 채로 파일이 떨어지면 불쾌하다.
      setMessage('이 카드를 저장해 단톡방에 공유해 보세요.');
      TossHaptic.success();
    } catch {
      setMessage('카드를 만들지 못했어요. 잠시 후 다시 시도해 주세요.');
      TossHaptic.warning();
    } finally {
      setBusy(false);
    }
  };

  const save = () => {
    if (!preview) return;
    TossHaptic.impact();
    try {
      const anchor = document.createElement('a');
      anchor.href = preview;
      anchor.download = `${fileName}.png`;
      anchor.click();
      setMessage('이미지를 저장했어요.');
    } catch {
      // 저장이 막힌 환경에서도 미리보기는 남으므로 길게 눌러 저장할 수 있다.
      setMessage('저장이 막혀 있어요. 카드를 길게 눌러 저장해 주세요.');
    }
  };

  return (
    <section style={{ marginTop: 18, textAlign: 'left' }}>
      <button type="button" style={{ ...BUTTON, opacity: busy ? 0.5 : 1 }} onClick={build} disabled={busy}>
        {busy ? '카드 만드는 중...' : label}
      </button>
      {message && <p style={{ marginTop: 9, color: '#6B7684', fontSize: 13 }}>{message}</p>}
      {preview && (
        <>
          <img
            src={preview}
            alt="공유용 결과 카드 미리보기"
            style={{ display: 'block', width: '100%', marginTop: 12, border: '1px solid #E5E8EB', borderRadius: 14 }}
          />
          <button type="button" style={{ ...BUTTON, marginTop: 10, background: '#191F28' }} onClick={save}>
            이미지 저장하기
          </button>
        </>
      )}
    </section>
  );
}
