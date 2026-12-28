import type { LocalizedText } from "@/interfaces/Common";

export interface Region {
  /** Stable slug, safe to store. */
  code: string;
  name: LocalizedText;
}
