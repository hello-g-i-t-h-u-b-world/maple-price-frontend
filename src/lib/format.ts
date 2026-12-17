// [새로 작성] 메소·날짜·할인율 표시 규칙 (설계 문서 4.6)

const EOK = 100_000_000; // 1억
const MAN = 10_000; // 1만

/**
 * 메소를 억·만 단위로 읽기 쉽게 바꾼다. 만 미만은 버린다.
 * 예: 9800000000 → "98억", 11250000000 → "112억 5,000만", 50000000 → "5,000만", 7999999999 → "79억 9,999만"
 */
export function formatMeso(meso: number | null | undefined): string {
  if (meso == null) return "–";
  const eok = Math.floor(meso / EOK);
  const man = Math.floor((meso % EOK) / MAN);
  if (eok === 0 && man === 0) return `${meso.toLocaleString("ko-KR")}메소`;
  const parts: string[] = [];
  if (eok > 0) parts.push(`${eok.toLocaleString("ko-KR")}억`);
  if (man > 0) parts.push(`${man.toLocaleString("ko-KR")}만`);
  return parts.join(" ");
}

/**
 * 막대 그래프 위처럼 좁은 곳에 쓰는 짧은 억 단위. 소수 첫째 자리까지.
 * 예: 9800000000 → "98억", 11250000000 → "112.5억", 50000000 → "0.5억"
 */
export function formatEokShort(meso: number): string {
  const eok = Math.round((meso / EOK) * 10) / 10;
  return `${eok.toLocaleString("ko-KR")}억`;
}

/** 억 단위 입력을 메소로. 비었거나 숫자가 아니면 null. 예: "100" → 10000000000, "2.5" → 250000000 */
export function parseEok(input: string): number | null {
  const n = Number(input.trim());
  if (!input.trim() || !Number.isFinite(n) || n < 0) return null;
  return Math.round(n * EOK);
}

/** "2026-12-14" → "12.14" */
export function formatDay(date: string): string {
  const [, m, d] = date.split("-");
  return `${Number(m)}.${d}`;
}

/** 체결 시각(ISO) → 한국 시간 "12.14 15:30" */
export function formatDateTime(iso: string): string {
  const parts = new Intl.DateTimeFormat("ko-KR", {
    timeZone: "Asia/Seoul",
    month: "numeric",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(new Date(iso));
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return `${get("month")}.${get("day")} ${get("hour")}:${get("minute")}`;
}

/**
 * 시세 대비 할인율. 시세가 없거나 가격이 없으면 null.
 * 백엔드 PriceCalculator.discountPct와 같은 식: (1 − 가격/시세) × 100, 소수 첫째 자리 반올림.
 * 예: 가격 81억, 시세 110억 → 26.4
 */
export function discountPct(price: number | null, market: number | null): number | null {
  if (price == null || market == null || market <= 0) return null;
  return Math.round((1 - price / market) * 1000) / 10;
}

/** 할인율 문구. 예: 26.4 → "시세보다 26.4% 쌈", -3 → "시세보다 3% 비쌈", 0 → "시세와 같음" */
export function discountText(pct: number): string {
  if (pct > 0) return `시세보다 ${pct}% 쌈`;
  if (pct < 0) return `시세보다 ${-pct}% 비쌈`;
  return "시세와 같음";
}

/** "장신구 > 펜던트" → "펜던트", "어깨장식" → "어깨장식" */
export function slotName(category: string): string {
  const parts = category.split(">");
  return parts[parts.length - 1].trim();
}
