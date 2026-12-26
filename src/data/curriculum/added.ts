/**
 * Lessons written after people had already started learning, each with the lessons the
 * beginner path teaches before it. `isSetAside` in `@/lib/curriculum` uses this to keep a new
 * lesson from appearing behind someone who has moved past it, while newcomers who follow the
 * path meet it in order.
 */
export const ADDED_LESSONS: Readonly<Record<string, readonly string[]>> = {
  "core-u0-l1": [],
  "core-u0-l2": ["core-u0-l1", "core-u1-l1"],
  "core-u0-l3": ["core-u0-l1", "core-u1-l1", "core-u1-l2"],
  "ielts-u0-l1": [],
  "ielts-u3-l4": [],
};
