export type SkillSummary = {
  slug: string;
  name: string;
  summary: string;
  category: string;
  tags: string[];
  version: string;
  visibility: "public" | "members";
  download_count: number;
  updated_at: string;
};

export type Skill = SkillSummary & { content: string };

export const SKILL_LIST_COLUMNS =
  "slug, name, summary, category, tags, version, visibility, download_count, updated_at";

export const CATEGORY_LABELS: Record<string, string> = {
  community: "Community",
  fundraising: "Fundraising",
  research: "Research",
  product: "Product",
  engineering: "Engineering",
  general: "General",
};

export const categoryLabel = (c: string) => CATEGORY_LABELS[c] ?? c;
