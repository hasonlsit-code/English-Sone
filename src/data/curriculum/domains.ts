import type { Track } from "./types";

export { bankingTrack } from "./banking";
export { officeTrack } from "./office";
export { techTrack } from "./tech";
export { travelTrack } from "./travel";

/** Planned domains, listed in the catalog so learners can see what is coming. */
export const upcomingTracks: Track[] = [
  {
    id: "health",
    kind: "domain",
    title: "Y tế & Chăm sóc sức khỏe",
    subtitle: "Bác sĩ, điều dưỡng, dược sĩ",
    desc: "Hỏi bệnh, giải thích triệu chứng, hướng dẫn dùng thuốc.",
    icon: "HeartPulse",
    levels: "A2 → B1",
    audience: "Nhân viên y tế, người đi khám bệnh ở nước ngoài.",
    status: "soon",
    units: [],
  },
  {
    id: "sales",
    kind: "domain",
    title: "Bán hàng & CSKH",
    subtitle: "Sales, retail, call center",
    desc: "Tư vấn sản phẩm, xử lý phàn nàn, chốt đơn với khách quốc tế.",
    icon: "ShoppingBag",
    levels: "A2 → B1",
    audience: "Nhân viên bán hàng, chăm sóc khách hàng, chủ shop online.",
    status: "soon",
    units: [],
  },
  {
    id: "fnb",
    kind: "domain",
    title: "Nhà hàng & F&B",
    subtitle: "Phục vụ, pha chế, quản lý",
    desc: "Chào đón khách, giới thiệu món, xử lý yêu cầu đặc biệt.",
    icon: "Utensils",
    levels: "A2",
    audience: "Nhân viên phục vụ, barista, quản lý nhà hàng.",
    status: "soon",
    units: [],
  },
];
