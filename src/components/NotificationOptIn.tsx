import { useEffect, useRef, useState } from 'react';
import { isMinVersionSupported, Notification } from '@apps-in-toss/web-framework';
import appSpec from '../../app.spec.json';
import './NotificationOptIn.css';

/**
 * 스마트발송 동의 CTA.
 *
 * 앱 진입 시 자동으로 동의를 요청하면 다크패턴으로 분류되어 반려된다.
 * 사용자가 기록을 한 번이라도 남긴 뒤, 알림이 실제로 도움이 되는 자리에 배치한다.
 * 문구·시각은 `app.spec.json`에서 읽어 콘솔 동의문과 어긋나지 않게 한다.
 */

const notifications = appSpec.notifications;
type NotificationConfig = {
  status?: string;
  templateCode?: string;
  schedule?: string;
  message?: string;
};

interface NotificationOptInProps {
  config?: NotificationConfig;
  initiallyAgreed?: boolean;
  onAgreed?: () => void | Promise<void>;
  onRevoke?: () => void | Promise<void>;
}

type OptInState = 'idle' | 'working' | 'agreed' | 'rejected' | 'revoked' | 'error' | 'unsupported';

export default function NotificationOptIn({ config = notifications, initiallyAgreed = false, onAgreed, onRevoke }: NotificationOptInProps) {
  const templateCode = config?.templateCode ?? '';
  const schedule = config?.schedule || '정기 알림';
  const message = config?.message || '새로운 기록과 리포트를 알려드려요.';
  const [state, setState] = useState<OptInState>('idle');
  const [revoking, setRevoking] = useState(false);
  const cleanupRef = useRef<(() => void) | null>(null);

  useEffect(() => { if (initiallyAgreed) setState('agreed'); }, [initiallyAgreed]);
  useEffect(() => () => cleanupRef.current?.(), []);

  if (!templateCode || config?.status !== 'active') return null;
  if (state === 'unsupported') return null;

  const request = () => {
    if (state === 'working') return;
    let supported = false;
    try {
      supported =
        isMinVersionSupported({ android: '5.255.0', ios: '5.255.0' }) &&
        Notification.requestAgreement.isSupported();
    } catch {
      supported = false;
    }
    if (!supported) {
      setState('unsupported');
      return;
    }

    setState('working');
    cleanupRef.current?.();
    cleanupRef.current = null;
    try {
      cleanupRef.current = Notification.requestAgreement({
        options: { templateCode },
        onEvent: ({ type }) => {
          cleanupRef.current?.();
          cleanupRef.current = null;
          if (type === 'agreementRejected') setState('rejected');
          else void Promise.resolve(onAgreed?.()).then(() => setState('agreed')).catch(() => setState('error'));
        },
        onError: () => {
          cleanupRef.current?.();
          cleanupRef.current = null;
          setState('idle');
        },
      });
    } catch {
      cleanupRef.current?.();
      cleanupRef.current = null;
      setState('idle');
    }
  };

  if (state === 'agreed') {
    return (
      <div className="notify-card">
        <p className="notify-body">{schedule}에 알림을 보내드릴게요.</p>
        {onRevoke && <button className="notify-secondary-button" disabled={revoking} onClick={() => {
          setRevoking(true);
          void Promise.resolve(onRevoke()).then(() => setState('revoked')).catch(() => setState('error')).finally(() => setRevoking(false));
        }}>{revoking ? '변경 중' : '이 알림 끄기'}</button>}
      </div>
    );
  }

  return (
    <div className="notify-card">
      <p className="notify-title">{schedule} 알림 받기</p>
      <p className="notify-body">
        {message}
        {state === 'rejected' ? ' 다시 신청할 수 있어요.' : ''}
        {state === 'error' ? ' 신청을 저장하지 못했어요. 연결을 확인하고 다시 시도해 주세요.' : ''}
      </p>
      <button className="notify-button" onClick={request} disabled={state === 'working'}>
        {state === 'working' ? '요청 중' : state === 'revoked' ? '알림 다시 켜기' : '알림 받기'}
      </button>
    </div>
  );
}
