// Builds every image the profile README shows, in the same paper-and-ink
// style as bhaskar.amurot.com.
//
//   node scripts/profile.mjs          all images
//   node scripts/profile.mjs github   only the contributions card (run daily by CI)
//
// No dependencies. Fonts and pictures are embedded, because GitHub serves
// README images sandboxed and they cannot load anything else.
import { readFile, writeFile } from "node:fs/promises";

const USER = "binarybhaskar";
const here = (p) => new URL(p, import.meta.url);
const b64 = async (p) => (await readFile(here(p))).toString("base64");

// Every image is drawn twice. GitHub shows the one that matches the visitor's theme.
const THEMES = {
  light: {
    suffix: "",
    paper: "#f2f3f5",
    card: "#ffffff",
    line: "#dcdfe5",
    lineStrong: "#c0c5cf",
    ink: "#15171c",
    muted: "#505663",
    dim: "#6b7280",
    linkerly: "#e2e9f8",
    ebbly: "#e6f4cd",
    levels: ["#e4e6eb", "#b4b9c4", "#7d8492", "#454b58", "#15171c"],
  },
  dark: {
    suffix: "-dark",
    paper: "#191c22",
    card: "#15171c",
    line: "#2c313a",
    lineStrong: "#434a56",
    ink: "#f2f3f5",
    muted: "#a9afbb",
    dim: "#8a909c",
    linkerly: "#1b2640",
    ebbly: "#243118",
    levels: ["#23272e", "#3d434e", "#6b7280", "#a9afbb", "#f2f3f5"],
  },
};
let C = THEMES.light;

const sans = await b64("fonts/google-sans-flex.woff2");
const mono = await b64("fonts/jetbrains-mono.woff2");
const STYLE = `<style>
@font-face{font-family:'GSF';font-weight:100 1000;src:url(data:font/woff2;base64,${sans}) format('woff2')}
@font-face{font-family:'JBM';font-weight:400;src:url(data:font/woff2;base64,${mono}) format('woff2')}
text{font-family:'GSF',ui-sans-serif,system-ui,-apple-system,'Segoe UI',sans-serif}
.m{font-family:'JBM',ui-monospace,SFMono-Regular,Menlo,monospace}
</style>`;

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const svg = (w, h, label, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}"><title>${esc(label)}</title>${STYLE}${body}</svg>\n`;
const out = (name, content) =>
  writeFile(here(`../assets/${name.replace(".svg", `${C.suffix}.svg`)}`), content);

// --- Static images -------------------------------------------------------

async function banner() {
  const wave = await b64("img/wave.png");
  const lines = ["Bhaskar Patel builds Android", "apps that keep your data", "on your phone."];
  return svg(
    1200,
    400,
    "Bhaskar Patel builds Android apps that keep your data on your phone.",
    `<rect x=".75" y=".75" width="1198.5" height="398.5" rx="28" fill="${C.paper}" stroke="${C.line}" stroke-width="1.5"/>
${lines.map((t, i) => `<text x="64" y="${122 + i * 66}" font-size="60" font-weight="560" letter-spacing="-2.1" fill="${C.ink}">${t}</text>`).join("\n")}
<text x="66" y="318" font-size="23" fill="${C.muted}">Android developer and founder of Amurot.</text>
<text x="66" y="350" font-size="23" fill="${C.muted}">Linkerly and Ebbly are live on Google Play.</text>
<path d="M900 372h236" stroke="${C.lineStrong}" stroke-width="1.5"/>
<image x="937" y="72" width="162" height="300" href="data:image/png;base64,${wave}" style="image-rendering:pixelated"/>`,
  );
}

function button(label, width, solid = false) {
  const fill = solid ? C.ink : C.card;
  const text = solid ? C.paper : C.ink;
  return svg(
    width,
    52,
    label,
    `<rect x=".75" y=".75" width="${width - 1.5}" height="50.5" rx="25.25" fill="${fill}" stroke="${solid ? C.muted : C.lineStrong}" stroke-width="1.5"/>
<text x="${width / 2}" y="32" text-anchor="middle" font-size="17.5" font-weight="560" fill="${text}">${label}</text>`,
  );
}

function appCard({ name, lines, url, stage, logo }) {
  return svg(
    592,
    300,
    `${name}: ${lines.join(" ")}`,
    `<rect width="592" height="300" rx="28" fill="${stage}"/>
<clipPath id="l"><rect x="40" y="40" width="64" height="64" rx="16"/></clipPath>
<image x="40" y="40" width="64" height="64" href="${logo}" clip-path="url(#l)"/>
<text x="38" y="168" font-size="46" font-weight="560" letter-spacing="-1.4" fill="${C.ink}">${name}</text>
${lines.map((t, i) => `<text x="40" y="${206 + i * 29}" font-size="21" fill="${C.muted}">${esc(t)}</text>`).join("\n")}
<text x="552" y="76" text-anchor="end" class="m" font-size="16.5" fill="${C.muted}">${url}</text>`,
  );
}

async function studio() {
  // The mark is drawn in ink, so it takes the theme's ink colour.
  const mark = (await readFile(here("img/amurot.svg"), "utf8")).replaceAll("#231f20", C.ink);
  const logo = Buffer.from(mark).toString("base64");
  return svg(
    1200,
    136,
    "Amurot: the independent studio behind Linkerly and Ebbly.",
    `<rect x=".75" y=".75" width="1198.5" height="134.5" rx="28" fill="${C.card}" stroke="${C.line}" stroke-width="1.5"/>
<image x="40" y="40" width="56" height="56" href="data:image/svg+xml;base64,${logo}"/>
<text x="118" y="66" font-size="30" font-weight="560" letter-spacing="-.7" fill="${C.ink}">Amurot</text>
<text x="119" y="98" font-size="20" fill="${C.muted}">The independent studio behind both apps. Calm, private software for Android.</text>
<text x="1160" y="74" text-anchor="end" class="m" font-size="16.5" fill="${C.muted}">amurot.com</text>`,
  );
}

async function buildStatic() {
  await out("banner.svg", await banner());
  await out("btn-website.svg", button("bhaskar.amurot.com", 218, true));
  await out("btn-resume.svg", button("Resume", 112));
  await out("btn-linkedin.svg", button("LinkedIn", 120));
  await out("btn-email.svg", button("Email", 96));
  await out(
    "card-linkerly.svg",
    appCard({
      name: "Linkerly",
      lines: ["A private bookmark manager. Save links", "from any app and find them offline."],
      url: "linkerly.amurot.com",
      stage: C.linkerly,
      logo: `data:image/svg+xml;base64,${await b64("img/linkerly.svg")}`,
    }),
  );
  await out(
    "card-ebbly.svg",
    appCard({
      name: "Ebbly",
      lines: ["A subscription tracker. Reminders before", "every renewal, in your own currency."],
      url: "ebbly.amurot.com",
      stage: C.ebbly,
      logo: `data:image/png;base64,${await b64("img/ebbly.png")}`,
    }),
  );
  await out("card-amurot.svg", await studio());
}

// --- Contributions card --------------------------------------------------

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const plural = (n, word) => `${n.toLocaleString("en-US")} ${word}${n === 1 ? "" : "s"}`;

function streaks(days) {
  let longest = 0;
  let run = 0;
  for (const d of days) {
    run = d.count > 0 ? run + 1 : 0;
    longest = Math.max(longest, run);
  }
  // Today may simply not have happened yet, so an empty last day doesn't end the streak.
  const upTo = days.at(-1).count > 0 ? days : days.slice(0, -1);
  let current = 0;
  for (let i = upTo.length - 1; i >= 0 && upTo[i].count > 0; i--) current++;
  return { current, longest };
}

async function loadDays() {
  const res = await fetch(`https://github-contributions-api.jogruber.de/v4/${USER}?y=last`, {
    signal: AbortSignal.timeout(20000),
  });
  if (!res.ok) throw new Error(`contributions: HTTP ${res.status}`);
  const days = (await res.json()).contributions;
  if (!Array.isArray(days) || days.length < 300) throw new Error("contributions: unexpected data");
  return days;
}

async function buildGithub(days) {
  const LEVELS = C.levels;

  const total = days.reduce((sum, d) => sum + d.count, 0);
  const { current, longest } = streaks(days);
  const best = days.reduce((a, b) => (b.count > a.count ? b : a));

  const CELL = 17;
  const STEP = 21;
  const X0 = 46;
  const Y0 = 168;
  const firstDow = new Date(`${days[0].date}T00:00:00Z`).getUTCDay();
  const cells = [];
  const labels = [];
  let lastMonth = -1;
  let lastLabelWeek = -9;
  days.forEach((d, i) => {
    const week = Math.floor((i + firstDow) / 7);
    const dow = (i + firstDow) % 7;
    cells.push(
      `<rect x="${X0 + week * STEP}" y="${Y0 + dow * STEP}" width="${CELL}" height="${CELL}" rx="4" fill="${LEVELS[d.level]}"/>`,
    );
    const month = Number(d.date.slice(5, 7)) - 1;
    if (month !== lastMonth) {
      // Skip a label that would collide with the previous one (a partial first month).
      if (week - lastLabelWeek >= 3) {
        labels.push(`<text x="${X0 + week * STEP}" y="${Y0 - 12}" class="m" font-size="15" fill="${C.dim}">${MONTHS[month]}</text>`);
        lastLabelWeek = week;
      }
      lastMonth = month;
    }
  });

  const stat = (x, value, label) =>
    `<text x="${x}" y="72" text-anchor="end" font-size="26" font-weight="560" letter-spacing="-.5" fill="${C.ink}">${value}</text>
<text x="${x}" y="98" text-anchor="end" font-size="17" fill="${C.muted}">${label}</text>`;
  const legendX = 1154 - (5 * STEP - 4);

  await out(
    "github.svg",
    svg(
      1200,
      372,
      `${plural(total, "contribution")} on GitHub in the last year. Current streak ${plural(current, "day")}, longest ${plural(longest, "day")}.`,
      `<rect x=".75" y=".75" width="1198.5" height="370.5" rx="28" fill="${C.card}" stroke="${C.line}" stroke-width="1.5"/>
<text x="44" y="88" font-size="60" font-weight="560" letter-spacing="-2.1" fill="${C.ink}">${total.toLocaleString("en-US")}</text>
<text x="46" y="118" font-size="19" fill="${C.muted}">contributions on GitHub in the last year</text>
${stat(820, plural(current, "day"), "current streak")}
${stat(990, plural(longest, "day"), "longest streak")}
${stat(1154, String(best.count), "most in one day")}
${labels.join("\n")}
${cells.join("")}
<text x="${legendX - 12}" y="${Y0 + 7 * STEP + 26}" text-anchor="end" font-size="16" fill="${C.dim}">Less</text>
${LEVELS.map((c, i) => `<rect x="${legendX + i * STEP}" y="${Y0 + 7 * STEP + 12}" width="${CELL}" height="${CELL}" rx="4" fill="${c}"/>`).join("")}
<text x="46" y="${Y0 + 7 * STEP + 26}" font-size="16" fill="${C.dim}">Each square is a day. ${C.suffix ? "Brighter" : "Darker"} means more.</text>`,
    ),
  );
}

const only = process.argv[2];
const days = await loadDays();
for (const theme of Object.values(THEMES)) {
  C = theme;
  if (only !== "github") await buildStatic();
  await buildGithub(days);
}
console.log(`[profile] drew ${only === "github" ? "the contributions card" : "all images"} for ${days.length} days`);
