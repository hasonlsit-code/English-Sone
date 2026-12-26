import { STORY } from "@/components/home/story";
import { getLesson, getTrack } from "@/data/curriculum";
import { FIELD_DOOR, getPath, type PathId } from "@/lib/paths";
import type { VisitorStep } from "./visitor-report";

const PAGES: Record<string, string> = {
  "/": "Trang chủ",
  "/learn": "Danh sách khóa học",
  "/auth": "Đăng ký, đăng nhập",
  "/dictionary": "Từ điển",
  "/grammar": "Ngữ pháp",
  "/play": "Trò chơi Sona Rush",
  "/practice": "Luyện tập",
  "/reset-password": "Đặt lại mật khẩu",
};

export function pageName(path: string): string {
  if (PAGES[path]) return PAGES[path];
  const [, section = "", id = ""] = path.split("/");
  if (section === "learn") return `Khóa ${getTrack(id)?.title ?? id}`;
  if (section === "talk" || section === "apply") return `Bài ${getLesson(id)?.lesson.title ?? id}`;
  if (section === "grammar") return "Ngữ pháp, một chủ điểm";
  return path;
}

export function doorName(id: string): string {
  if (id === "field") return FIELD_DOOR.title;
  return getPath(id as PathId)?.title ?? getTrack(id)?.title ?? id;
}

export const storyName = (id: string) =>
  STORY.find((p) => p.id === id)?.label ?? (id === "ve" ? "Cuối truyện (10 khóa)" : id);

/** One step of a visitor's journey, as a short sentence. */
export function stepName({ name, path, detail }: VisitorStep): string {
  switch (name) {
    case "view":
      return `Mở ${pageName(path)}`;
    case "door":
      return `Chọn lối vào: ${doorName(detail)}`;
    case "placement_start":
      return "Bắt đầu bài xếp lớp";
    case "placement_done":
      return "Làm xong bài xếp lớp";
    case "trial_start":
      return "Bắt đầu bài học thử";
    case "trial_done":
      return "Học xong bài thử";
    case "speak_done":
      return "Nói thử với Sona";
    case "demo":
      return "Bấm nghe hoặc sửa câu ở trang chủ";
    case "story":
      return `Đọc truyện tới: ${storyName(detail)}`;
    case "signup":
      return "Tạo tài khoản";
    case "lesson_done":
      return `Học xong bài ${getLesson(detail)?.lesson.title ?? detail}`;
    default:
      return name;
  }
}
