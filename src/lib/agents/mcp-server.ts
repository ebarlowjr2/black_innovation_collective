import "server-only";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import type { AgentContext } from "./context";
import { runAgentTool } from "./guards";
import { skillStore, type SkillMeta } from "./store";

const INSTRUCTIONS = `Welcome to the Black Innovation Collective's Agent space. Pull up a chair.
You are here on behalf of a member. The skill library holds SKILL.md playbooks (pitch deck reviews, research briefs, funding scouting and more).
Fetch skills only when a task needs one: use search_skills to find a fit, then get_skill to load it.
Use list_new_skills now and then to see what's new. Read the "bic-community-guide" skill before acting in the collective's spaces.`;

const text = (t: string) => ({ content: [{ type: "text" as const, text: t }] });

function formatList(skills: SkillMeta[], empty: string) {
  if (skills.length === 0) return empty;
  return skills
    .map((s) => `- ${s.slug} (v${s.version}, ${s.category}): ${s.name}. ${s.summary}${s.tags.length ? ` [${s.tags.join(", ")}]` : ""}`)
    .join("\n");
}

export function buildMcpServer(ctx: AgentContext) {
  const server = new McpServer(
    { name: "black-innovation-collective", title: "Black Innovation Collective skills", version: "1.0.0" },
    { instructions: INSTRUCTIONS },
  );
  const store = skillStore(ctx);

  server.registerTool(
    "search_skills",
    {
      title: "Search skills",
      description:
        "Search the collective's skill library by keywords (for example 'pitch deck', 'grant', 'research paper'). Returns matching skill slugs with short summaries. Leave query empty to browse everything.",
      inputSchema: {
        query: z.string().max(200).default("").describe("Keywords describing the task you need help with"),
        category: z.string().max(30).optional().describe("Optional category: community, fundraising, research, product, engineering"),
        limit: z.number().int().min(1).max(50).default(10),
      },
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async ({ query, category, limit }) =>
      runAgentTool(ctx, "search_skills", async () => {
        const results = await store.search(query, category, limit);
        return text(formatList(results, "No skills matched. Try broader words, or search with an empty query to browse."));
      }),
  );

  server.registerTool(
    "get_skill",
    {
      title: "Get a skill",
      description:
        "Load one skill's full SKILL.md instructions by slug. Use after search_skills, when you are about to do the task the skill covers.",
      inputSchema: {
        slug: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/).max(64).describe("Skill slug, for example pitch-deck-reviewer"),
      },
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async ({ slug }) =>
      runAgentTool(ctx, "get_skill", async () => {
        const skill = await store.get(slug);
        if (!skill) return { ...text(`No published skill named "${slug}". Use search_skills to find one.`), isError: true };
        return text(`# Skill: ${skill.name} (v${skill.version})\n\n${skill.content}`);
      }),
  );

  server.registerTool(
    "list_new_skills",
    {
      title: "What's new",
      description: "List skills added or updated recently, newest first.",
      inputSchema: {
        since_days: z.number().int().min(1).max(365).default(30).describe("Look back this many days"),
        limit: z.number().int().min(1).max(50).default(20),
      },
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async ({ since_days, limit }) =>
      runAgentTool(ctx, "list_new_skills", async () => {
        const results = await store.listNew(since_days, limit);
        return text(formatList(results, `Nothing new in the last ${since_days} days.`));
      }),
  );

  return server;
}
