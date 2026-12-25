/** Each course owns one flat colour. Panels keep ink lettering in light and dark. */
export const TRACK_ART: Record<string, { name: string; panel: string }> = {
  pronunciation: { name: "Phát âm\n& phản xạ", panel: "bg-[#8fd3ff] text-ink" },
  core: { name: "Giao tiếp\ncơ bản", panel: "bg-muc text-white" },
  ielts: { name: "IELTS\nSpeaking", panel: "bg-[#ff9352] text-ink" },
  travel: { name: "Tiếng Anh\ndu lịch", panel: "bg-da-quang text-ink" },
  banking: { name: "Ngân hàng\n& tài chính", panel: "bg-[#b4efcd] text-ink" },
  tech: { name: "Công nghệ\n& IT", panel: "bg-[#c9beff] text-ink" },
  office: { name: "Tiếng Anh\ncông sở", panel: "bg-[#ffd3bd] text-ink" },
  health: { name: "Y tế &\nchăm sóc", panel: "bg-[#a3e8e1] text-ink" },
  sales: { name: "Bán hàng\n& CSKH", panel: "bg-[#ffc0d6] text-ink" },
  fnb: { name: "Nhà hàng\n& F&B", panel: "bg-[#ffd08a] text-ink" },
};

export const DEFAULT_TRACK_PANEL = "bg-secondary text-foreground";

export const trackIconSrc = (id: string) => `/study/icons/${TRACK_ART[id] ? id : "books"}.webp`;
