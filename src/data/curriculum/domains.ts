import type { Track } from "./types";

export { bankingTrack } from "./banking";
export { fnbTrack } from "./fnb";
export { healthTrack } from "./health";
export { officeTrack } from "./office";
export { salesTrack } from "./sales";
export { techTrack } from "./tech";
export { travelTrack } from "./travel";

/** Planned domains, listed in the catalog when new upcoming tracks are scheduled. */
export const upcomingTracks: Track[] = [];
