import { FIELD_DOOR, FIELD_TRACK_IDS, PATH_IDS, getPath, pathLessons } from "@/lib/paths";

/** Folder in /study/places for each way in. */
const ART = { start: "core", deeper: "pronunciation", ielts: "ielts", field: "travel" };

/** The four ways in, in learning order, as they are offered wherever someone chooses. */
export const DOORS = PATH_IDS.map((id) => {
  const path = getPath(id);
  const { title, door, who } = path ?? FIELD_DOOR;
  return {
    id,
    title,
    door,
    who,
    first: path
      ? `Bắt đầu: ${path.stages[0]!.title}`
      : `Chọn một trong ${FIELD_TRACK_IDS.length} lĩnh vực`,
    size: path ? `${pathLessons(path).length} bài` : "6 bài mỗi lĩnh vực",
    art: ART[id],
  };
});

export type Door = (typeof DOORS)[number];
