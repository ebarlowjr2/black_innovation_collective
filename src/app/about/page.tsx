export const metadata = { title: "About" };

export default function About() {
  return (
    <article className="mx-auto max-w-2xl space-y-4 py-8">
      <h1 className="text-3xl font-bold">About the collective</h1>
      <p className="text-muted">
        The Black Innovation Collective is a community of Black tech innovators and founders who
        share tips, resources and opportunities so we can build and grow together.
      </p>
      <p className="text-muted">
        This platform is our shared home: part resource repository, part community board, with a
        blog and space to collaborate on projects. Membership is invite-only while we grow.
      </p>
    </article>
  );
}
