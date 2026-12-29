export type SiteTemplate = {
  id: string;
  name: string;
  summary: string;
  prompt: string;
  html: string;
};

function page(title: string, css: string, body: string) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${title}</title>
  <style>${css}</style>
</head>
<body>
${body}
</body>
</html>`;
}

export const TEMPLATES: SiteTemplate[] = [
  {
    id: "harbor-pine",
    name: "Harbor & Pine",
    summary: "A coastal architecture studio with tide-table hours and project plates.",
    prompt:
      "A one-page site for Harbor & Pine, a two-person architecture studio in Port Townsend that designs cedar houses for wet weather.",
    html: page(
      "Harbor & Pine",
      `body{margin:0;font-family:Georgia,serif;background:#e7eef1;color:#1c2b33}
      header,main,footer{max-width:920px;margin:0 auto;padding:32px 24px}
      h1{font-size:64px;line-height:.9;margin:0 0 16px}
      .rule{height:1px;background:#1c2b33;margin:24px 0}
      .grid{display:grid;grid-template-columns:1.2fr .8fr;gap:32px}
      .plate{background:#f7fbfc;padding:24px;border:1px solid #1c2b33}
      a{color:#9c3b24}`,
      `<header>
        <p>Port Townsend · since 2014</p>
        <h1>Harbor<br/>&amp; Pine</h1>
        <p>Cedar houses that stay dry in a climate that never quite does.</p>
      </header>
      <div class="rule"></div>
      <main class="grid">
        <section>
          <h2>Selected work</h2>
          <p>Point Wilson bathhouse, 2023. A 40-foot drying room facing the strait, with a copper scupper that ices shut in January and is meant to.</p>
          <p>Cape George cabin, 2021. Sleeps four, heats with a single masonry stove, and keeps the mudroom larger than the kitchen.</p>
        </section>
        <aside class="plate">
          <h2>Studio hours</h2>
          <p>Tuesday–Friday, 9–4. Site visits by tide, not by calendar.</p>
          <p><a href="mailto:studio@harborandpine.example">studio@harborandpine.example</a></p>
        </aside>
      </main>
      <footer>Harbor &amp; Pine · 118 Water Street</footer>`,
    ),
  },
  {
    id: "kiln-radio",
    name: "Kiln Radio",
    summary: "An independent station schedule with a night-shift booth and listener mail.",
    prompt:
      "A one-page site for Kiln Radio, a community station broadcasting from a converted bakery in Detroit.",
    html: page(
      "Kiln Radio 91.4",
      `body{margin:0;background:#1f2a24;color:#e8efe6;font-family:"Trebuchet MS",sans-serif}
      header,main,footer{max-width:880px;margin:0 auto;padding:28px 20px}
      h1{font-size:56px;margin:0}
      .freq{letter-spacing:.2em;color:#d7a15a}
      ol{padding-left:20px}
      li{margin:10px 0}
      a{color:#d7a15a}`,
      `<header>
        <p class="freq">91.4 FM · Detroit</p>
        <h1>Kiln Radio</h1>
        <p>Live from the old brick oven on Michigan Avenue. No syndicated hours after 9.</p>
      </header>
      <main>
        <h2>Tonight</h2>
        <ol>
          <li>6:00 — Freight: Great Lakes shipping reports read over dub plates.</li>
          <li>8:00 — Night baker: callers trade recipes that use yesterday’s bread.</li>
          <li>11:00 — After the kiln: one uninterrupted album, chosen by the engineer.</li>
        </ol>
        <p>Write the booth at <a href="mailto:booth@kilnradio.example">booth@kilnradio.example</a>.</p>
      </main>
      <footer>Listener-supported. Transmitter on the roof, oven still warm.</footer>`,
    ),
  },
  {
    id: "marlow-type",
    name: "Marlow Type",
    summary: "A type foundry specimen with sizes, licenses, and a specimen paragraph.",
    prompt:
      "A one-page specimen site for Marlow Type, a small foundry releasing a text face cut for legal briefs.",
    html: page(
      "Marlow Type — Brief Text",
      `body{margin:0;background:#f4efe6;color:#241c16;font-family:Palatino,serif}
      header,main,footer{max-width:760px;margin:0 auto;padding:36px 22px}
      h1{font-size:52px;margin:0 0 8px}
      .sample{font-size:28px;line-height:1.35}
      table{width:100%;border-collapse:collapse}
      td,th{border-top:1px solid #241c16;padding:8px 0;text-align:left}`,
      `<header>
        <p>Foundry specimen 04</p>
        <h1>Brief Text</h1>
        <p>A text face for arguments that run long and still need to be read aloud.</p>
      </header>
      <main>
        <p class="sample">The court is asked to notice the tide tables, not the rumor of them.</p>
        <table>
          <tr><th>Cut</th><th>Sizes</th><th>License</th></tr>
          <tr><td>Text</td><td>9–18 pt</td><td>Desktop, 5 seats</td></tr>
          <tr><td>Display</td><td>24–96 pt</td><td>Desktop, 5 seats</td></tr>
        </table>
      </main>
      <footer>Marlow Type · set in Brief Text</footer>`,
    ),
  },
  {
    id: "northline-ferry",
    name: "Northline Ferry",
    summary: "A local ferry timetable with fares, weather holds, and dock notes.",
    prompt:
      "A one-page site for the Northline Ferry between Anacortes and a fictional island called Rook.",
    html: page(
      "Northline Ferry",
      `body{margin:0;background:#d9e4ea;color:#163040;font-family:Verdana,sans-serif}
      header,main,footer{max-width:840px;margin:0 auto;padding:28px 20px}
      h1{font-size:48px;margin:0}
      table{width:100%;border-collapse:collapse;background:#f4f8fa}
      td,th{border:1px solid #163040;padding:8px}
      .hold{background:#163040;color:#f4f8fa;padding:12px 16px}`,
      `<header>
        <p>Anacortes → Rook Island</p>
        <h1>Northline Ferry</h1>
        <p>Forty minutes if the ebb is kind. Foot passengers only after 7.</p>
      </header>
      <main>
        <p class="hold">Weather hold: sailings pause when the channel hits 28 knots.</p>
        <table>
          <tr><th>Leave Anacortes</th><th>Leave Rook</th><th>Fare</th></tr>
          <tr><td>6:40</td><td>7:30</td><td>$8</td></tr>
          <tr><td>12:10</td><td>13:00</td><td>$8</td></tr>
          <tr><td>17:45</td><td>18:35</td><td>$6 after 5</td></tr>
        </table>
      </main>
      <footer>Tickets at the blue shed. No cars. Bikes ride free on the last boat.</footer>`,
    ),
  },
  {
    id: "ada-okonkwo",
    name: "Ada Okonkwo",
    summary: "A photographer’s one-page book with series notes and print sizes.",
    prompt:
      "A portfolio page for Ada Okonkwo, a photographer documenting night markets in Lagos and Lisbon.",
    html: page(
      "Ada Okonkwo — Night Markets",
      `body{margin:0;background:#111;color:#f2efe8;font-family:Gill Sans,sans-serif}
      header,main,footer{max-width:900px;margin:0 auto;padding:32px 20px}
      h1{font-size:60px;margin:0;font-weight:500}
      .series{display:grid;grid-template-columns:1fr 1fr;gap:24px}
      article{border-top:1px solid #f2efe8;padding-top:12px}`,
      `<header>
        <p>Photographs, 2019–2026</p>
        <h1>Ada Okonkwo</h1>
        <p>Night markets, shot on a 35mm rangefinder after the generators start.</p>
      </header>
      <main class="series">
        <article>
          <h2>Balogun after rain</h2>
          <p>Lagos, 2024. Prints 40×50 cm, edition of 12.</p>
        </article>
        <article>
          <h2>Feira da Ladra, 2 a.m.</h2>
          <p>Lisbon, 2022. The stall that only sells keys.</p>
        </article>
      </main>
      <footer>Studio visits in Mouraria on Thursdays. ada@okonkwo.example</footer>`,
    ),
  },
  {
    id: "field-notes",
    name: "Field Notes",
    summary: "A newsletter landing page with the current issue and archive years.",
    prompt:
      "A landing page for Field Notes, a monthly letter about urban soil, written by a municipal arborist.",
    html: page(
      "Field Notes",
      `body{margin:0;background:#efe8d8;color:#2b261c;font-family:Cambria,serif}
      header,main,footer{max-width:720px;margin:0 auto;padding:32px 20px}
      h1{font-size:54px;margin:0}
      .issue{background:#fffaf0;border:1px solid #2b261c;padding:20px}
      a{color:#2b261c}`,
      `<header>
        <p>A letter from the street trees desk</p>
        <h1>Field Notes</h1>
        <p>Twelve issues a year about the dirt under sidewalks.</p>
      </header>
      <main>
        <article class="issue">
          <h2>Issue 38 — Salt line</h2>
          <p>Why the maples on the east side of Division yellow first, and what the snow fleet can change before December.</p>
        </article>
        <p>Archive: 2024 · 2025 · 2026</p>
      </main>
      <footer>Written by R. Pell. No sponsors. Unsubscribe from any issue footer.</footer>`,
    ),
  },
];

export function getTemplate(id: string | null | undefined) {
  return TEMPLATES.find((template) => template.id === id) ?? null;
}
