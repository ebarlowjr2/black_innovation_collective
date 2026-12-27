/*
 * The images shown when a link to the site is shared (LinkedIn, X, iMessage,
 * Slack...). Used by the `opengraph-image.tsx` files next to each page.
 *
 *   siteCard()    full logo, tagline and description
 *   titleCard()   a page's or blog post's own title
 */
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { SITE_DESCRIPTION, SITE_NAME, SITE_TAGLINE, SITE_URL } from "@/lib/site";

export const CARD_SIZE = { width: 1200, height: 630 };
export const CARD_TYPE = "image/png";

// CSS variables don't work in generated images. Keep in step with src/styles/tokens.css.
const color = {
  background: "#1e2226",
  foreground: "#edeae4",
  muted: "#a3b5ba",
  card: "#123a44",
  accent: "#c9a54e",
  goldLight: "#e2c47c",
  goldDark: "#a9873a",
};

const goldBar = `linear-gradient(90deg, ${color.goldDark}, ${color.goldLight}, ${color.goldDark})`;
const domain = new URL(SITE_URL).hostname.replace(/^www\./, "");

const dataUrl = (png: Buffer) => `data:image/png;base64,${png.toString("base64")}`;

// Loaded once, outside the render, so cards can be prerendered at build time.
const [regular, bold, logoFile, markFile] = await Promise.all([
  readFile(join(process.cwd(), "assets/fonts/Geist-Regular.ttf")),
  readFile(join(process.cwd(), "assets/fonts/Geist-Bold.ttf")),
  readFile(join(process.cwd(), "public/brand/bic-logo.png")),
  readFile(join(process.cwd(), "public/brand/bic-mark.png")),
]);
const logo = dataUrl(logoFile);
const mark = dataUrl(markFile);

function render(element: React.ReactElement) {
  return new ImageResponse(element, {
    ...CARD_SIZE,
    fonts: [
      { name: "Geist", data: regular, weight: 400, style: "normal" },
      { name: "Geist", data: bold, weight: 700, style: "normal" },
    ],
  });
}

export function siteCard() {
  return render(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        background: color.background,
        color: color.foreground,
        fontFamily: "Geist",
      }}
    >
      {/* The logo file has a black background, so it sits on a black panel. */}
      <div
        style={{
          width: 540,
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#000000",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={logo} width={540} height={540} alt="" />
      </div>
      <div style={{ width: 8, height: "100%", background: `linear-gradient(180deg, ${color.goldDark}, ${color.goldLight}, ${color.goldDark})` }} />
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "0 64px",
          background: color.card,
        }}
      >
        {SITE_TAGLINE.split(" ").map((word) => (
          <div key={word} style={{ fontSize: 76, fontWeight: 700, lineHeight: 1.15, letterSpacing: -2 }}>
            {word}
          </div>
        ))}
        <div style={{ marginTop: 32, fontSize: 30, lineHeight: 1.4 }}>{SITE_DESCRIPTION}</div>
        <div style={{ marginTop: 36, fontSize: 26, fontWeight: 700, color: color.goldLight }}>{domain}</div>
      </div>
    </div>,
  );
}

/** Shrinks long titles so they stay inside the card; past three lines they end in "…". */
function titleSize(title: string) {
  if (title.length <= 40) return 88;
  if (title.length <= 80) return 70;
  return 58;
}

export function titleCard({ title, label, byline }: { title: string; label: string; byline?: string }) {
  return render(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        background: color.background,
        color: color.foreground,
        fontFamily: "Geist",
      }}
    >
      <div style={{ height: 10, background: goldBar }} />
      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", padding: "0 72px" }}>
        <div style={{ fontSize: 28, fontWeight: 700, color: color.accent }}>{label}</div>
        <div
          style={{
            display: "block",
            marginTop: 20,
            fontSize: titleSize(title),
            fontWeight: 700,
            lineHeight: 1.15,
            letterSpacing: -2,
            lineClamp: 3,
            wordBreak: "break-word",
          }}
        >
          {title}
        </div>
        {byline && <div style={{ marginTop: 28, fontSize: 30, color: color.muted }}>{byline}</div>}
      </div>
      <div
        style={{
          height: 132,
          display: "flex",
          alignItems: "center",
          padding: "0 72px",
          background: color.card,
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={mark} width={76} height={76} alt="" style={{ borderRadius: 12 }} />
        <div style={{ marginLeft: 24, fontSize: 30, fontWeight: 700 }}>{SITE_NAME}</div>
        <div style={{ marginLeft: "auto", fontSize: 26, color: color.goldLight }}>{domain}</div>
      </div>
    </div>,
  );
}
