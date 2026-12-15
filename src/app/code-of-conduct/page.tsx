export const metadata = { title: "Code of conduct" };

const RULES = [
  ["Lift each other up", "Share generously, give credit, and assume good intent."],
  ["Be respectful", "No harassment, hate speech, or personal attacks. Disagree with ideas, not people."],
  ["Keep it real", "Share honest experiences and accurate information. Label promotions clearly."],
  ["Protect the community", "Don't share members' private information or content outside the collective without permission."],
  ["Help moderators", "Report anything that breaks these rules. Moderators may remove content or accounts."],
];

export default function CodeOfConduct() {
  return (
    <article className="mx-auto max-w-2xl space-y-6 py-8">
      <h1 className="text-3xl font-bold">Code of conduct</h1>
      <ol className="space-y-4">
        {RULES.map(([t, b], i) => (
          <li key={t} className="card flex gap-4">
            <span className="text-lg font-bold text-accent">{i + 1}</span>
            <div>
              <h2 className="font-semibold">{t}</h2>
              <p className="text-sm text-muted">{b}</p>
            </div>
          </li>
        ))}
      </ol>
    </article>
  );
}
