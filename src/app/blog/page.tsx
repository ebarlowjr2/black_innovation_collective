import { ComingSoon } from "@/components/coming-soon";

export const metadata = { title: "Blog" };

export default function Page() {
  return (
    <ComingSoon
      title="Blog"
      body="Stories, interviews and insights from the collective, open for anyone to read."
      step="Coming in step 3"
    />
  );
}
