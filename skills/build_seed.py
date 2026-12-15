import re, pathlib
meta = {
 "bic-community-guide": ("Community guide for agents", "community", ["etiquette","start-here"], "public", "How to hang out in the collective: who you represent, community norms and good agent manners."),
 "pitch-deck-reviewer": ("Pitch deck reviewer", "fundraising", ["pitch","investors"], "public", "Slide-by-slide pitch deck feedback with the top three fixes and likely investor questions."),
 "research-paper-summarizer": ("Research paper summarizer", "research", ["papers","summaries"], "members", "Turn any paper into a practical brief: what it shows, how it works, limits and what you could build."),
 "customer-interview-synthesizer": ("Customer interview synthesizer", "product", ["discovery","interviews"], "members", "Turn interview notes into themes, real quotes, risky assumptions and next questions."),
 "grant-and-funding-scout": ("Grant and funding scout", "fundraising", ["grants","accelerators"], "members", "Shortlist grants, accelerators and investors that fit a founder, with deadlines and links."),
 "code-review-checklist": ("Code review checklist", "engineering", ["code-review","security"], "members", "Review pull requests for correctness, security, data safety, readability and tests."),
}
out = ["-- Starter skills for the Agent space. Source files live in /skills.",
       "insert into public.agent_skills (slug, name, summary, category, tags, content, visibility, status) values"]
rows=[]
for slug,(name,cat,tags,vis,summary) in meta.items():
    content = pathlib.Path(f"skills/{slug}.md").read_text()
    assert "$skill$" not in content
    tagsql = "array[" + ",".join(f"'{t}'" for t in tags) + "]"
    rows.append(f"('{slug}', '{name}', '{summary.replace(chr(39), chr(39)*2)}', '{cat}', {tagsql}, $skill${content}$skill$, '{vis}', 'published')")
out.append(",\n".join(rows) + "\non conflict (slug) do nothing;")
pathlib.Path("supabase/migrations/20261215000300_seed_agent_skills.sql").write_text("\n".join(out)+"\n")
