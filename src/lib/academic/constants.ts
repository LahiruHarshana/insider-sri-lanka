export const PUBLICATION_STATUSES = ["DRAFT", "PUBLISHED", "ARCHIVED"] as const;
export type PublicationStatus = (typeof PUBLICATION_STATUSES)[number];

export const FEE_DISPLAY_MODES = [
  "FIXED_PRICE",
  "ENQUIRE_FOR_FEE",
  "NOT_CONFIRMED",
] as const;
export type FeeDisplayMode = (typeof FEE_DISPLAY_MODES)[number];

export const CURRICULUM_TYPES = ["MODULES", "TIERED_LEVELS"] as const;
export type CurriculumType = (typeof CURRICULUM_TYPES)[number];

export const BATCH_STATUSES = [
  "DRAFT",
  "UPCOMING",
  "OPEN",
  "CLOSED",
  "IN_PROGRESS",
  "COMPLETED",
  "CANCELLED",
] as const;

export type BatchStatus = (typeof BATCH_STATUSES)[number];

export const BATCH_ALLOWED_TRANSITIONS: Record<
  BatchStatus,
  readonly BatchStatus[]
> = {
  DRAFT: ["UPCOMING", "OPEN", "CANCELLED"],
  UPCOMING: ["OPEN", "CLOSED", "CANCELLED"],
  OPEN: ["CLOSED", "IN_PROGRESS", "CANCELLED"],
  CLOSED: ["OPEN", "IN_PROGRESS", "CANCELLED"],
  IN_PROGRESS: ["COMPLETED", "CANCELLED"],
  COMPLETED: [],
  CANCELLED: [],
};
