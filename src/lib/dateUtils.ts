/**
 * 날짜 문자열은 반드시 이 파일을 거친다.
 *
 * `new Date().toISOString().split('T')[0]`은 UTC 기준이라 KST 00:00~08:59 사이에
 * 전날 날짜를 돌려준다. 스트릭·출석·D-day가 아침마다 하루씩 밀리는 원인이므로 쓰지 않는다.
 * `getFullYear()` 계열도 기기 시간대를 따라가므로 해외 로밍/시간대 변경 기기에서 어긋난다.
 */

const KST_DATE_FORMAT = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Seoul',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

/** 특정 시점이 KST로 며칠인지. `date.toISOString().slice(0, 10)`을 이걸로 바꾼다. */
export function toKSTDateString(date: Date | number | string): string {
  const target = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(target.getTime())) return '';
  try {
    // en-CA 로케일이 YYYY-MM-DD를 내주므로 별도 조립이 필요 없다.
    return KST_DATE_FORMAT.format(target);
  } catch {
    // Intl의 timeZone 옵션을 못 쓰는 구형 웹뷰 대비 수동 보정.
    const shifted = new Date(target.getTime() + 9 * 3600 * 1000);
    const year = shifted.getUTCFullYear();
    const month = String(shifted.getUTCMonth() + 1).padStart(2, '0');
    const day = String(shifted.getUTCDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
}

/** Parse timezone-less date inputs as Seoul local time; explicit zones keep their stated instant. */
export function parseKSTDateTime(value: string | number): number {
  if (typeof value === 'number') return Number.isFinite(value) ? value : Number.NaN;
  const trimmed = value.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return Date.parse(`${trimmed}T00:00:00+09:00`);
  const localDateTime = /^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})(?::(\d{2})(\.\d{1,3})?)?$/.exec(trimmed);
  if (localDateTime) {
    const [, date, minute, second = '00', fraction = ''] = localDateTime;
    return Date.parse(`${date}T${minute}:${second}${fraction}+09:00`);
  }
  return new Date(trimmed).getTime();
}

/** KST 기준 오늘 `YYYY-MM-DD`. `daysOffset`으로 어제(-1)·내일(+1)을 얻는다. */
export function getKSTDateString(daysOffset = 0): string {
  return toKSTDateString(new Date(Date.now() + daysOffset * 86400000));
}

/** 두 `YYYY-MM-DD` 사이의 일수 차이. 스트릭 연속 판정에 쓴다. */
export function diffInDays(from: string, to: string): number {
  const start = Date.parse(`${from}T00:00:00Z`);
  const end = Date.parse(`${to}T00:00:00Z`);
  if (Number.isNaN(start) || Number.isNaN(end)) return Number.NaN;
  return Math.round((end - start) / 86400000);
}
