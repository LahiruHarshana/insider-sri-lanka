import type { PublishedHotel } from "@/types/hotels";

/** Fallback when MongoDB is unavailable — kept in sync with seed snapshots only. */
export const hotelShowcaseFallback: {
  eyebrow: string;
  headline: string;
  intro: string;
  hotels: PublishedHotel[];
} = {
  eyebrow: "Managed Properties",
  headline: "Hotels managed by Insider Sri Lanka",
  intro:
    "Live hospitality environments where our institute-aligned standards meet guest care, operations discipline, and scenic Sri Lankan settings.",
  hotels: [],
};