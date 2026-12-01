/**
 * 전면 광고 사전 안내의 상태만 들고 있는 아주 작은 스토어.
 * 어느 화면에서 광고를 요청하든 같은 안내가 뜨도록 App에 `<AdNoticeHost />` 하나만 둔다.
 */

export interface AdNoticeCopy {
  title: string;
  body: string;
  dismissLabel: string;
  confirmLabel: string;
}

export interface AdNoticeOptions extends Partial<AdNoticeCopy> {
  onDismiss?: () => void;
}

interface PendingNotice {
  copy: AdNoticeCopy;
  onConfirm: () => void;
  onDismiss?: () => void;
}

type Listener = (notice: PendingNotice | null) => void;

const DEFAULT_COPY: AdNoticeCopy = {
  title: '잠시 광고가 표시돼요',
  body: '확인을 누르면 전체 화면 광고가 표시돼요. 광고를 닫으면 보던 화면으로 돌아와요.',
  dismissLabel: '다음에',
  confirmLabel: '계속하기',
};

let pending: PendingNotice | null = null;
const listeners = new Set<Listener>();

function emit(): void {
  listeners.forEach((listener) => listener(pending));
}

/** 광고를 띄우기 전에 안내를 먼저 보여준다. 확인을 누르면 `onConfirm`이 실행된다. */
export function requestAdNotice(onConfirm: () => void, options: AdNoticeOptions = {}): void {
  const { onDismiss, ...copyOverrides } = options;
  pending = { copy: { ...DEFAULT_COPY, ...copyOverrides }, onConfirm, onDismiss };
  emit();
}

export function confirmAdNotice(): void {
  const notice = pending;
  pending = null;
  emit();
  notice?.onConfirm();
}

export function dismissAdNotice(): void {
  const notice = pending;
  pending = null;
  emit();
  notice?.onDismiss?.();
}

export function subscribeAdNotice(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function isAdNoticePending(): boolean {
  return pending !== null;
}

export function getPendingAdNotice(): PendingNotice | null {
  return pending;
}
