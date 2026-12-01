/**
 * 결과 화면을 단톡방·인스타에 올릴 수 있는 이미지로 굽는다.
 * 텍스트 링크 대신 이미지가 돌아야 공유가 실제로 일어난다.
 */

const WIDTH = 720;
const HEIGHT = 960;
const PADDING = 80;
const FONT = '-apple-system, BlinkMacSystemFont, "Pretendard", sans-serif';

export type ReceiptCard = {
  /** 상단 파란 뱃지 문구. 짧을수록 좋다. */
  badgeText: string;
  title: string;
  /** 가장 크게 보여줄 한 줄. 숫자나 판정 결과. */
  mainText: string;
  /** 보조 설명. 길면 자동 줄바꿈된다. */
  subDetail: string;
  /** 상품 공유 이미지에 함께 표시할 제휴 고지. */
  disclosureText?: string;
  footerText?: string;
};

function roundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  // 도형마다 beginPath로 끊지 않으면 이전 경로까지 같이 칠해진다.
  ctx.beginPath();
  if (typeof ctx.roundRect === 'function') {
    ctx.roundRect(x, y, w, h, r);
  } else {
    ctx.rect(x, y, w, h);
  }
  ctx.fill();
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines: number,
): void {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = '';
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (ctx.measureText(candidate).width > maxWidth && line) {
      lines.push(line);
      line = word;
      if (lines.length === maxLines) break;
    } else {
      line = candidate;
    }
  }
  if (lines.length < maxLines && line) lines.push(line);
  lines.forEach((entry, index) => ctx.fillText(entry, x, y + index * lineHeight));
}

/** 공유용 영수증 카드를 PNG data URL로 반환한다. */
export function createReceiptImage(card: ReceiptCard): Promise<string> {
  const canvas = document.createElement('canvas');
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const ctx = canvas.getContext('2d');
  if (!ctx) return Promise.reject(new Error('Canvas context not available'));

  ctx.fillStyle = '#F2F4F6';
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  ctx.fillStyle = '#FFFFFF';
  roundedRect(ctx, 40, 40, WIDTH - 80, HEIGHT - 80, 32);

  ctx.font = `bold 24px ${FONT}`;
  const badgeWidth = ctx.measureText(card.badgeText).width + 40;
  ctx.fillStyle = '#3182F6';
  roundedRect(ctx, PADDING, 80, badgeWidth, 48, 12);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(card.badgeText, PADDING + 20, 112);

  ctx.fillStyle = '#191F28';
  ctx.font = `bold 36px ${FONT}`;
  ctx.fillText(card.title, PADDING, 210);

  ctx.fillStyle = '#3182F6';
  ctx.font = `bold 64px ${FONT}`;
  ctx.fillText(card.mainText, PADDING, 300);

  ctx.strokeStyle = '#E5E8EB';
  ctx.lineWidth = 4;
  ctx.setLineDash([12, 12]);
  ctx.beginPath();
  ctx.moveTo(PADDING, 370);
  ctx.lineTo(WIDTH - PADDING, 370);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = '#6B7684';
  ctx.font = `28px ${FONT}`;
  wrapText(ctx, card.subDetail, PADDING, 440, WIDTH - PADDING * 2, 42, 6);

  if (card.disclosureText) {
    ctx.fillStyle = '#745828';
    ctx.font = `20px ${FONT}`;
    wrapText(ctx, card.disclosureText, PADDING, HEIGHT - 205, WIDTH - PADDING * 2, 28, 2);
  }

  ctx.fillStyle = '#B0B8C1';
  ctx.font = `bold 24px ${FONT}`;
  ctx.fillText(card.footerText ?? '토스 앱에서 확인하기', PADDING, HEIGHT - 120);

  return Promise.resolve(canvas.toDataURL('image/png'));
}
