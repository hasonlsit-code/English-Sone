import type { AdminRange } from "./admin-metrics";

export interface VisitorKpis {
  visitors: number;
  newVisitors: number;
  visits: number;
  seconds: number;
  left: number;
  triedOnly: number;
  signups: number;
  members: number;
}

export interface VisitorDay {
  day: string;
  visitors: number;
  tried: number;
  signups: number;
}

export interface VisitorStep {
  name: string;
  path: string;
  detail: string;
  at: string;
}

export interface RecentVisitor {
  code: string;
  firstAt: string;
  lastAt: string;
  visits: number;
  views: number;
  seconds: number;
  step: number;
  source: string;
  device: string;
  country: string;
  city: string;
  steps: VisitorStep[];
}

export interface VisitorReport {
  kpis: VisitorKpis;
  funnel: { step: number; visitors: number }[];
  tried: Record<string, number>;
  daily: VisitorDay[];
  pages: { path: string; views: number; visitors: number; exits: number; avgSeconds: number }[];
  details: { name: string; detail: string; visitors: number }[];
  sources: { key: string; visitors: number }[];
  devices: { key: string; visitors: number }[];
  places: { country: string; city: string; visitors: number }[];
  recent: RecentVisitor[];
}

export interface AdminVisitorsResponse extends VisitorReport {
  range: AdminRange;
  /** First and last day drawn on the chart. */
  from: string;
  to: string;
  previous: VisitorKpis | null;
}

export const FUNNEL_STEPS = [
  "Vào web",
  "Thử một phần nào đó",
  "Mở trang đăng ký",
  "Tạo tài khoản",
  "Học xong bài đầu tiên",
] as const;

export const share = (part: number, whole: number) =>
  whole > 0 ? Math.round((part / whole) * 100) : 0;

/** The step that loses the most people, as an index into the funnel; -1 when nobody left. */
export function biggestDrop(funnel: readonly { visitors: number }[]): number {
  let at = -1;
  let most = 0;
  for (let i = 1; i < funnel.length; i++) {
    const lost = funnel[i - 1]!.visitors - funnel[i]!.visitors;
    if (lost > most) [at, most] = [i, lost];
  }
  return at;
}

const SOURCE_NAMES: Record<string, string> = {
  direct: "Vào thẳng (gõ địa chỉ, dấu trang)",
  facebook: "Facebook",
  google: "Google",
  tiktok: "TikTok",
  zalo: "Zalo",
  youtube: "YouTube",
  instagram: "Instagram",
  bing: "Bing",
  coccoc: "Cốc Cốc",
};
export const sourceName = (key: string) => SOURCE_NAMES[key] ?? (key || "Không rõ");

const DEVICE_NAMES: Record<string, string> = {
  phone: "Điện thoại",
  tablet: "Máy tính bảng",
  desktop: "Máy tính",
};
export const deviceName = (key: string) => DEVICE_NAMES[key] ?? "Không rõ";

/** Kind of device from the browser's own description. */
export function deviceOf(userAgent: string): "phone" | "tablet" | "desktop" {
  if (/ipad|tablet/i.test(userAgent)) return "tablet";
  if (/mobi|iphone/i.test(userAgent)) return "phone";
  return /android/i.test(userAgent) ? "tablet" : "desktop";
}

/** Vercel names cities without Vietnamese marks. */
const CITY_NAMES: Record<string, string> = {
  "Ho Chi Minh City": "TP. Hồ Chí Minh",
  Hanoi: "Hà Nội",
  "Da Nang": "Đà Nẵng",
  Haiphong: "Hải Phòng",
  "Hai Phong": "Hải Phòng",
  "Can Tho": "Cần Thơ",
  "Bien Hoa": "Biên Hòa",
  "Nha Trang": "Nha Trang",
  Hue: "Huế",
  "Vung Tau": "Vũng Tàu",
  "Thu Dau Mot": "Thủ Dầu Một",
  "Da Lat": "Đà Lạt",
  "Buon Ma Thuot": "Buôn Ma Thuột",
  Vinh: "Vinh",
  "Thanh Hoa": "Thanh Hóa",
  "Hai Duong": "Hải Dương",
  "Bac Ninh": "Bắc Ninh",
  "Thai Nguyen": "Thái Nguyên",
  "Nam Dinh": "Nam Định",
  "Quy Nhon": "Quy Nhơn",
  "Ha Long": "Hạ Long",
};

export function placeLabel(country: string, city: string): string {
  if (!country && !city) return "Không rõ";
  const town = CITY_NAMES[city] ?? city;
  if (country === "VN") return town || "Việt Nam, không rõ tỉnh";
  let nation = country;
  try {
    nation = new Intl.DisplayNames(["vi"], { type: "region" }).of(country) ?? country;
  } catch {
    /* not a country code */
  }
  return town ? `${town}, ${nation}` : nation;
}

/** "45 giây", "3 phút 10 giây": page times are too short for whole minutes. */
export function shortTime(seconds: number): string {
  const s = Math.max(0, Math.round(seconds));
  if (s < 60) return `${s} giây`;
  const m = Math.floor(s / 60);
  if (m >= 60) return `${Math.floor(m / 60)} giờ ${m % 60} phút`;
  return s % 60 && m < 10 ? `${m} phút ${s % 60} giây` : `${m} phút`;
}

/** Every day of the range, with empty days as zero, so a quiet day looks quiet. */
export function fillDays(daily: readonly VisitorDay[], from: string, to: string): VisitorDay[] {
  const byDay = new Map(daily.map((d) => [d.day, d]));
  const out: VisitorDay[] = [];
  for (let t = Date.parse(`${from}T00:00:00Z`); t <= Date.parse(`${to}T00:00:00Z`); t += 864e5) {
    const day = new Date(t).toISOString().slice(0, 10);
    out.push(byDay.get(day) ?? { day, visitors: 0, tried: 0, signups: 0 });
  }
  return out;
}
