/** Each course owns one flat colour. Panels keep ink lettering in light and dark. */
export const TRACK_ART: Record<string, { name: string; panel: string }> = {
  pronunciation: { name: "Phát âm\n& phản xạ", panel: "bg-[#bfe3fb] text-ink" },
  core: { name: "Giao tiếp\ncơ bản", panel: "bg-[#ff9a5c] text-ink" },
  ielts: { name: "IELTS\nSpeaking", panel: "bg-[#ffcf5c] text-ink" },
  travel: { name: "Tiếng Anh\ndu lịch", panel: "bg-[#b5dfa0] text-ink" },
  banking: { name: "Ngân hàng\n& tài chính", panel: "bg-[#f3dc9a] text-ink" },
  tech: { name: "Công nghệ\n& IT", panel: "bg-[#c3d8f2] text-ink" },
  office: { name: "Tiếng Anh\ncông sở", panel: "bg-[#ffd6b5] text-ink" },
  health: { name: "Y tế &\nchăm sóc", panel: "bg-[#a9e2d8] text-ink" },
  sales: { name: "Bán hàng\n& CSKH", panel: "bg-[#ffbfae] text-ink" },
  fnb: { name: "Nhà hàng\n& F&B", panel: "bg-[#ffd98a] text-ink" },
};

export const DEFAULT_TRACK_PANEL = "bg-secondary text-foreground";

export const trackIconSrc = (id: string) => `/study/icons/${TRACK_ART[id] ? id : "books"}.webp`;
