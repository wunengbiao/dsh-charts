# SVG chart grammar

Recipes for the `dsh-charts` skill. Each one is a card that can be copied directly into a ` ```svg ` fence. Replace the data and labels; keep the geometry.

Shared rules live in `SKILL.md` §4–§6. This file only covers statistical-chart coordinates, formulas, and concrete SVG; structure diagrams (flow, sequence, state, class/ER, architecture, tree, timeline) use `structure-grammar.md`.

## 0. Card skeleton

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 356" width="100%" role="img">
  <title>Revenue by plan</title>
  <desc>Five plans ranked by monthly recurring revenue; one rung equals one thousand dollars.</desc>
  <rect width="480" height="356" rx="24" fill="#F0EFEB"/>
  <text x="30" y="36" font-size="17" font-weight="700" letter-spacing="-.02em" fill="#1C1C1A" font-family="Inter, system-ui, -apple-system, 'PingFang SC', 'Microsoft YaHei', sans-serif">Revenue by plan</text>
  <text x="30" y="55" font-size="11" font-weight="400" fill="#8F8E88" font-family="Inter, system-ui, -apple-system, 'PingFang SC', 'Microsoft YaHei', sans-serif">one rung = $1k MRR · June 2026</text>
  <!-- plot: x 44…441, y 78…280 -->
  <text x="240" y="330" font-size="7" font-weight="600" letter-spacing=".12em" fill="#B0AFA9" text-anchor="middle" font-family="Inter, system-ui, -apple-system, 'PingFang SC', 'Microsoft YaHei', sans-serif">ONE RUNG = $1K MRR</text>
</svg>
```

- `viewBox` is mandatory; `width="100%"` lets the chat column scale it. Never set a fixed pixel `width`/`height`.
- Keep the `role`/`title`/`desc` triple. The title inside the card is the visible headline; `<title>` is the accessible name.
- The card paints its own `#F0EFEB` background, so it survives both GUI themes.

## 1. Coordinates and helpers

Set these once per card, then reuse them.

```
plotX0 = 44, plotX1 = 441           // 480-wide card
plotY0 = 78, plotY1 = 280
baseY  = 280                        // ground line for bars

scale(value, domainMin, domainMax, rangeMin, rangeMax) =
  rangeMin + (value - domainMin) / (domainMax - domainMin) * (rangeMax - rangeMin)

x(i, n) = plotX0 + i * (plotX1 - plotX0) / (n - 1)
yBar(v, vMax) = baseY - (v / vMax) * 200   // 200px of usable height
polar(cx, cy, r, deg) = [cx + r*cos(deg*PI/180), cy + r*sin(deg*PI/180)]

rnd(i, k) = Math.abs(((i*73856093) ^ (k*19349663)) % 1000) / 1000
f(n) = Math.round(n * 10) / 10
esc(s) = s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
```

- Round every generated coordinate to one decimal. Sub-pixel noise makes hairlines look dirty.
- Domain minimum is `0` for length and area encodings. Only a scatter/two-axis plot may crop its domain, and then the subtitle must state the range.
- If a computed label position would leave the card, move the label inward rather than widening the viewBox.

## 2. Ladder bars

**Use when:** ≤8 categories, values are counts/money, and the reader should feel the number's size. Each unit gets one rung, so 12 is visibly countable.

**Math:** `step = 11` px per unit, `halfWidth = 19`, `dx = (450 - x0) / n`. Rung `k` sits at `y = baseY - k*step`. Width jitter is `halfWidth - 1.5 + rnd(k+1, i+2)*3`, opacity `0.55 + rnd(k+2, i+4)*0.45`. The top value label sits 11px above the topmost rung. Add a dot at every fifth rung.

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 356" width="100%" role="img">
  <title>Revenue by plan, rung by rung</title>
  <desc>Four plans ranked by monthly recurring revenue; one rung equals one thousand dollars.</desc>
  <rect width="480" height="356" rx="24" fill="#F0EFEB"/>
  <text x="30" y="36" font-size="17" font-weight="700" letter-spacing="-.02em" fill="#1C1C1A" font-family="Inter, system-ui, -apple-system, 'PingFang SC', 'Microsoft YaHei', sans-serif">Revenue by plan, rung by rung</text>
  <text x="30" y="55" font-size="11" font-weight="400" fill="#8F8E88" font-family="Inter, system-ui, -apple-system, 'PingFang SC', 'Microsoft YaHei', sans-serif">one rung = $1k MRR · dot marks every fifth</text>
  <line x1="66.1" y1="286" x2="105.9" y2="286" stroke="#1C1C1A" stroke-width="1" opacity="0.8"><title>SOLO — $12k MRR</title></line>
  <line x1="67.3" y1="275" x2="104.7" y2="275" stroke="#1C1C1A" stroke-width="1" opacity="0.9"><title>SOLO — $12k MRR</title></line>
  <line x1="67.8" y1="264" x2="104.2" y2="264" stroke="#1C1C1A" stroke-width="1" opacity="0.9"><title>SOLO — $12k MRR</title></line>
  <line x1="66" y1="253" x2="106" y2="253" stroke="#1C1C1A" stroke-width="1" opacity="0.7"><title>SOLO — $12k MRR</title></line>
  <line x1="66.4" y1="242" x2="105.6" y2="242" stroke="#1C1C1A" stroke-width="1" opacity="0.8"><title>SOLO — $12k MRR</title></line>
  <circle cx="111" cy="242" r=".9" fill="#C6C5BF"/>
  <line x1="67.9" y1="231" x2="104.1" y2="231" stroke="#1C1C1A" stroke-width="1" opacity="0.6"><title>SOLO — $12k MRR</title></line>
  <line x1="65.7" y1="220" x2="106.3" y2="220" stroke="#1C1C1A" stroke-width="1" opacity="0.8"><title>SOLO — $12k MRR</title></line>
  <line x1="68" y1="209" x2="104" y2="209" stroke="#1C1C1A" stroke-width="1" opacity="0.7"><title>SOLO — $12k MRR</title></line>
  <line x1="67.8" y1="198" x2="104.2" y2="198" stroke="#1C1C1A" stroke-width="1" opacity="0.7"><title>SOLO — $12k MRR</title></line>
  <line x1="65.9" y1="187" x2="106.1" y2="187" stroke="#1C1C1A" stroke-width="1" opacity="0.8"><title>SOLO — $12k MRR</title></line>
  <circle cx="111" cy="187" r=".9" fill="#C6C5BF"/>
  <line x1="67.8" y1="176" x2="104.2" y2="176" stroke="#1C1C1A" stroke-width="1" opacity="0.7"><title>SOLO — $12k MRR</title></line>
  <line x1="66.6" y1="165" x2="105.4" y2="165" stroke="#1C1C1A" stroke-width="1" opacity="0.6"><title>SOLO — $12k MRR</title></line>
  <text x="86" y="154" font-size="12" font-weight="800" fill="#1C1C1A" text-anchor="middle" font-family="Inter, system-ui, -apple-system, 'PingFang SC', 'Microsoft YaHei', sans-serif">12</text>
  <text x="86" y="305" font-size="7.5" font-weight="700" letter-spacing=".08em" fill="#8F8E88" text-anchor="middle" font-family="Inter, system-ui, -apple-system, 'PingFang SC', 'Microsoft YaHei', sans-serif">SOLO</text>

  <line x1="167.3" y1="286" x2="204.7" y2="286" stroke="#1C1C1A" stroke-width="1" opacity="0.8"><title>STUDIO — $9k MRR</title></line>
  <line x1="166.7" y1="275" x2="205.3" y2="275" stroke="#1C1C1A" stroke-width="1" opacity="0.9"><title>STUDIO — $9k MRR</title></line>
  <line x1="167.8" y1="264" x2="204.2" y2="264" stroke="#1C1C1A" stroke-width="1" opacity="0.9"><title>STUDIO — $9k MRR</title></line>
  <line x1="166.3" y1="253" x2="205.7" y2="253" stroke="#1C1C1A" stroke-width="1" opacity="0.9"><title>STUDIO — $9k MRR</title></line>
  <line x1="167.4" y1="242" x2="204.6" y2="242" stroke="#1C1C1A" stroke-width="1" opacity="0.6"><title>STUDIO — $9k MRR</title></line>
  <circle cx="211" cy="242" r=".9" fill="#C6C5BF"/>
  <line x1="168.1" y1="231" x2="203.9" y2="231" stroke="#1C1C1A" stroke-width="1" opacity="0.7"><title>STUDIO — $9k MRR</title></line>
  <line x1="167.9" y1="220" x2="204.1" y2="220" stroke="#1C1C1A" stroke-width="1" opacity="0.7"><title>STUDIO — $9k MRR</title></line>
  <line x1="166.4" y1="209" x2="205.6" y2="209" stroke="#1C1C1A" stroke-width="1" opacity="1"><title>STUDIO — $9k MRR</title></line>
  <line x1="165.8" y1="198" x2="206.2" y2="198" stroke="#1C1C1A" stroke-width="1" opacity="0.9"><title>STUDIO — $9k MRR</title></line>
  <text x="186" y="187" font-size="12" font-weight="800" fill="#1C1C1A" text-anchor="middle" font-family="Inter, system-ui, -apple-system, 'PingFang SC', 'Microsoft YaHei', sans-serif">9</text>
  <text x="186" y="305" font-size="7.5" font-weight="700" letter-spacing=".08em" fill="#8F8E88" text-anchor="middle" font-family="Inter, system-ui, -apple-system, 'PingFang SC', 'Microsoft YaHei', sans-serif">STUDIO</text>

  <line x1="266.9" y1="286" x2="305.1" y2="286" stroke="#1C1C1A" stroke-width="1" opacity="0.9"><title>PRO — $6k MRR</title></line>
  <line x1="266.8" y1="275" x2="305.2" y2="275" stroke="#1C1C1A" stroke-width="1" opacity="0.6"><title>PRO — $6k MRR</title></line>
  <line x1="266.3" y1="264" x2="305.7" y2="264" stroke="#1C1C1A" stroke-width="1" opacity="0.6"><title>PRO — $6k MRR</title></line>
  <line x1="266.2" y1="253" x2="305.8" y2="253" stroke="#1C1C1A" stroke-width="1" opacity="0.7"><title>PRO — $6k MRR</title></line>
  <line x1="267.8" y1="242" x2="304.2" y2="242" stroke="#1C1C1A" stroke-width="1" opacity="0.8"><title>PRO — $6k MRR</title></line>
  <circle cx="311" cy="242" r=".9" fill="#C6C5BF"/>
  <line x1="267.1" y1="231" x2="304.9" y2="231" stroke="#1C1C1A" stroke-width="1" opacity="0.7"><title>PRO — $6k MRR</title></line>
  <text x="286" y="220" font-size="12" font-weight="800" fill="#1C1C1A" text-anchor="middle" font-family="Inter, system-ui, -apple-system, 'PingFang SC', 'Microsoft YaHei', sans-serif">6</text>
  <text x="286" y="305" font-size="7.5" font-weight="700" letter-spacing=".08em" fill="#8F8E88" text-anchor="middle" font-family="Inter, system-ui, -apple-system, 'PingFang SC', 'Microsoft YaHei', sans-serif">PRO</text>

  <line x1="365.6" y1="286" x2="406.4" y2="286" stroke="#1C1C1A" stroke-width="1" opacity="0.6"><title>TEAM — $4k MRR</title></line>
  <line x1="366.8" y1="275" x2="405.2" y2="275" stroke="#1C1C1A" stroke-width="1" opacity="1"><title>TEAM — $4k MRR</title></line>
  <line x1="366" y1="264" x2="406" y2="264" stroke="#1C1C1A" stroke-width="1" opacity="0.7"><title>TEAM — $4k MRR</title></line>
  <line x1="366.3" y1="253" x2="405.7" y2="253" stroke="#1C1C1A" stroke-width="1" opacity="0.8"><title>TEAM — $4k MRR</title></line>
  <text x="386" y="242" font-size="12" font-weight="800" fill="#1C1C1A" text-anchor="middle" font-family="Inter, system-ui, -apple-system, 'PingFang SC', 'Microsoft YaHei', sans-serif">4</text>
  <text x="386" y="305" font-size="7.5" font-weight="700" letter-spacing=".08em" fill="#8F8E88" text-anchor="middle" font-family="Inter, system-ui, -apple-system, 'PingFang SC', 'Microsoft YaHei', sans-serif">TEAM</text>
  <line x1="30" y1="291" x2="450" y2="291" stroke="#DEDDD6" stroke-width=".8"/>
  <text x="240" y="330" font-size="7" font-weight="600" letter-spacing=".12em" fill="#B0AFA9" text-anchor="middle" font-family="Inter, system-ui, -apple-system, 'PingFang SC', 'Microsoft YaHei', sans-serif">ONE RUNG = $1K MRR · DOT MARKS EVERY FIFTH</text>
</svg>
```

**Failure modes:** starting the ladder above zero; making `step` so large that the tallest bar leaves the card; using continuous bars here (this recipe is for countable discrete units, not smooth totals).

## 3. Hairline line

**Use when:** a daily/hourly series has ≤30 points and you want one visible mark per record.

**Math:** `x(d) = 48 + d * 392/(n-1)`, `y(v) = 280 - (v / max) * 190`. Draw an 8px stem at every x, then the polyline, then dots. Weekend or missing dots are hollow: `fill="#F0EFEB"` with `stroke="#1C1C1A"`. Label at most two peaks; keep them ≥6 points apart. The peak label uses `paint-order="stroke"` with a 3px paper stroke so it stays readable over the line.

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 356" width="100%" role="img">
  <title>Checkout latency, day by day</title>
  <desc>Twenty-one daily latency readings; hollow dots mark weekends.</desc>
  <rect width="480" height="356" rx="24" fill="#F0EFEB"/>
  <text x="30" y="36" font-size="17" font-weight="700" letter-spacing="-.02em" fill="#1C1C1A" font-family="Inter, system-ui, -apple-system, 'PingFang SC', 'Microsoft YaHei', sans-serif">Checkout latency, day by day</text>
  <text x="30" y="55" font-size="11" font-weight="400" fill="#8F8E88" font-family="Inter, system-ui, -apple-system, 'PingFang SC', 'Microsoft YaHei', sans-serif">one dot = one day · hollow = weekend · hairline stems keep the calendar honest</text>  <line x1="48" y1="280" x2="48" y2="272" stroke="#C6C5BF" stroke-width=".6"/>
  <line x1="67.6" y1="280" x2="67.6" y2="272" stroke="#C6C5BF" stroke-width=".6"/>
  <line x1="87.2" y1="280" x2="87.2" y2="272" stroke="#C6C5BF" stroke-width=".6"/>
  <line x1="106.8" y1="280" x2="106.8" y2="272" stroke="#C6C5BF" stroke-width=".6"/>
  <line x1="126.4" y1="280" x2="126.4" y2="272" stroke="#C6C5BF" stroke-width=".6"/>
  <line x1="146" y1="280" x2="146" y2="272" stroke="#C6C5BF" stroke-width=".6"/>
  <line x1="165.6" y1="280" x2="165.6" y2="272" stroke="#C6C5BF" stroke-width=".6"/>
  <line x1="185.2" y1="280" x2="185.2" y2="272" stroke="#C6C5BF" stroke-width=".6"/>
  <line x1="204.8" y1="280" x2="204.8" y2="272" stroke="#C6C5BF" stroke-width=".6"/>
  <line x1="224.4" y1="280" x2="224.4" y2="272" stroke="#C6C5BF" stroke-width=".6"/>
  <line x1="244" y1="280" x2="244" y2="272" stroke="#C6C5BF" stroke-width=".6"/>
  <line x1="263.6" y1="280" x2="263.6" y2="272" stroke="#C6C5BF" stroke-width=".6"/>
  <line x1="283.2" y1="280" x2="283.2" y2="272" stroke="#C6C5BF" stroke-width=".6"/>
  <line x1="302.8" y1="280" x2="302.8" y2="272" stroke="#C6C5BF" stroke-width=".6"/>
  <line x1="322.4" y1="280" x2="322.4" y2="272" stroke="#C6C5BF" stroke-width=".6"/>
  <line x1="342" y1="280" x2="342" y2="272" stroke="#C6C5BF" stroke-width=".6"/>
  <line x1="361.6" y1="280" x2="361.6" y2="272" stroke="#C6C5BF" stroke-width=".6"/>
  <line x1="381.2" y1="280" x2="381.2" y2="272" stroke="#C6C5BF" stroke-width=".6"/>
  <line x1="400.8" y1="280" x2="400.8" y2="272" stroke="#C6C5BF" stroke-width=".6"/>
  <line x1="420.4" y1="280" x2="420.4" y2="272" stroke="#C6C5BF" stroke-width=".6"/>
  <line x1="440" y1="280" x2="440" y2="272" stroke="#C6C5BF" stroke-width=".6"/>
  <line x1="30" y1="280" x2="450" y2="280" stroke="#DEDDD6" stroke-width=".8"/>
  <path d="M48 151.2 L 67.6 130.4 L 87.2 100 L 106.8 90 L 126.4 90.2 L 146 114.7 L 165.6 129.3 L 185.2 150.4 L 204.8 149.8 L 224.4 165.3 L 244 183 L 263.6 182.7 L 283.2 177 L 302.8 164.3 L 322.4 186.2 L 342 187.3 L 361.6 203.7 L 381.2 218.6 L 400.8 227.9 L 420.4 203.3 L 440 186.9" fill="none" stroke="#1C1C1A" stroke-width="1.2" stroke-linejoin="round"/>
  <circle cx="48" cy="151.2" r="2.2" fill="#1C1C1A" stroke="#1C1C1A" stroke-width="0"><title>Day 1 — 42 ms</title></circle>
  <circle cx="67.6" cy="130.4" r="2.2" fill="#1C1C1A" stroke="#1C1C1A" stroke-width="0"><title>Day 2 — 48 ms</title></circle>
  <circle cx="87.2" cy="100" r="2.2" fill="#1C1C1A" stroke="#1C1C1A" stroke-width="0"><title>Day 3 — 58 ms</title></circle>
  <circle cx="106.8" cy="90" r="2.2" fill="#1C1C1A" stroke="#1C1C1A" stroke-width="0"><title>Day 4 — 62 ms</title></circle>
  <circle cx="126.4" cy="90.2" r="2.2" fill="#1C1C1A" stroke="#1C1C1A" stroke-width="0"><title>Day 5 — 61 ms</title></circle>
  <circle cx="146" cy="114.7" r="2.2" fill="#F0EFEB" stroke="#1C1C1A" stroke-width="1.1"><title>Day 6 — 54 ms</title></circle>
  <circle cx="165.6" cy="129.3" r="2.2" fill="#F0EFEB" stroke="#1C1C1A" stroke-width="1.1"><title>Day 7 — 49 ms</title></circle>
  <circle cx="185.2" cy="150.4" r="2.2" fill="#1C1C1A" stroke="#1C1C1A" stroke-width="0"><title>Day 8 — 42 ms</title></circle>
  <circle cx="204.8" cy="149.8" r="2.2" fill="#1C1C1A" stroke="#1C1C1A" stroke-width="0"><title>Day 9 — 42 ms</title></circle>
  <circle cx="224.4" cy="165.3" r="2.2" fill="#1C1C1A" stroke="#1C1C1A" stroke-width="0"><title>Day 10 — 37 ms</title></circle>
  <circle cx="244" cy="183" r="2.2" fill="#1C1C1A" stroke="#1C1C1A" stroke-width="0"><title>Day 11 — 31 ms</title></circle>
  <circle cx="263.6" cy="182.7" r="2.2" fill="#1C1C1A" stroke="#1C1C1A" stroke-width="0"><title>Day 12 — 32 ms</title></circle>
  <circle cx="283.2" cy="177" r="2.2" fill="#F0EFEB" stroke="#1C1C1A" stroke-width="1.1"><title>Day 13 — 33 ms</title></circle>
  <circle cx="302.8" cy="164.3" r="2.2" fill="#F0EFEB" stroke="#1C1C1A" stroke-width="1.1"><title>Day 14 — 37 ms</title></circle>
  <circle cx="322.4" cy="186.2" r="2.2" fill="#1C1C1A" stroke="#1C1C1A" stroke-width="0"><title>Day 15 — 30 ms</title></circle>
  <circle cx="342" cy="187.3" r="2.2" fill="#1C1C1A" stroke="#1C1C1A" stroke-width="0"><title>Day 16 — 30 ms</title></circle>
  <circle cx="361.6" cy="203.7" r="2.2" fill="#1C1C1A" stroke="#1C1C1A" stroke-width="0"><title>Day 17 — 25 ms</title></circle>
  <circle cx="381.2" cy="218.6" r="2.2" fill="#1C1C1A" stroke="#1C1C1A" stroke-width="0"><title>Day 18 — 20 ms</title></circle>
  <circle cx="400.8" cy="227.9" r="2.2" fill="#1C1C1A" stroke="#1C1C1A" stroke-width="0"><title>Day 19 — 17 ms</title></circle>
  <circle cx="420.4" cy="203.3" r="2.2" fill="#F0EFEB" stroke="#1C1C1A" stroke-width="1.1"><title>Day 20 — 25 ms</title></circle>
  <circle cx="440" cy="186.9" r="2.2" fill="#F0EFEB" stroke="#1C1C1A" stroke-width="1.1"><title>Day 21 — 30 ms</title></circle>
  <text x="106.8" y="78" font-size="9.5" font-weight="800" fill="#1C1C1A" text-anchor="middle" paint-order="stroke" stroke="#F0EFEB" stroke-width="3" font-family="Inter, system-ui, -apple-system, 'PingFang SC', 'Microsoft YaHei', sans-serif">62 ms</text>
  <text x="48" y="298" font-size="7.5" font-weight="600" letter-spacing=".1em" fill="#8F8E88" text-anchor="middle" font-family="Inter, system-ui, -apple-system, 'PingFang SC', 'Microsoft YaHei', sans-serif">JUN 1</text>
  <text x="244" y="298" font-size="7.5" font-weight="600" letter-spacing=".1em" fill="#8F8E88" text-anchor="middle" font-family="Inter, system-ui, -apple-system, 'PingFang SC', 'Microsoft YaHei', sans-serif">JUN 11</text>
  <text x="440" y="298" font-size="7.5" font-weight="600" letter-spacing=".1em" fill="#8F8E88" text-anchor="middle" font-family="Inter, system-ui, -apple-system, 'PingFang SC', 'Microsoft YaHei', sans-serif">JUN 21</text>
  <text x="240" y="330" font-size="7" font-weight="600" letter-spacing=".12em" fill="#B0AFA9" text-anchor="middle" font-family="Inter, system-ui, -apple-system, 'PingFang SC', 'Microsoft YaHei', sans-serif">ONE DOT = ONE DAY · HOLLOW = WEEKEND · P95 / MS</text>
</svg>
```

**Failure modes:** calling all points equal in weight (then it is a bar chart); labeling every point; drawing a smooth spline that invents values between records.

## 4. Dot-matrix heat

**Use when:** a repeated grid (weekday × hour, cohort × week). Area encodes the value.

**Math:** `r = 1.3 + sqrt(v) * 2.2`; color thresholds at 66% and 33% of max. Quiet cells keep a `r=0.85` dot in `#D8D6D1` instead of disappearing. Ring the peak with a dashed `2 3` circle.

```svg
<g>
  <text x="78" y="95" font-size="7.5" font-weight="700" fill="#6A6963" text-anchor="end" letter-spacing=".08em" font-family="Inter, system-ui, sans-serif">MON</text>
  <circle cx="92" cy="92" r="5.1" fill="#B0AFA9"><title>MON 8:00 — 3 tickets</title></circle>
  <circle cx="126" cy="92" r="8.9" fill="#6A6963"><title>MON 9:00 — 12 tickets</title></circle>
  <circle cx="160" cy="92" r="12.5" fill="#1C1C1A"><title>MON 10:00 — 26 tickets</title></circle>
  <circle cx="194" cy="92" r="13.9" fill="#1C1C1A"><title>MON 11:00 — 33 tickets</title></circle>
  <circle cx="194" cy="92" r="17.5" fill="none" stroke="#1C1C1A" stroke-width="1" stroke-dasharray="2 3"/>
  <text x="78" y="123" font-size="7.5" font-weight="700" fill="#6A6963" text-anchor="end" letter-spacing=".08em" font-family="Inter, system-ui, sans-serif">TUE</text>
  <circle cx="92" cy="120" r="4.4" fill="#B0AFA9"><title>TUE 8:00 — 2 tickets</title></circle>
  <circle cx="126" cy="120" r="7.5" fill="#B0AFA9"><title>TUE 9:00 — 8 tickets</title></circle>
  <circle cx="160" cy="120" r="10.9" fill="#6A6963"><title>TUE 10:00 — 19 tickets</title></circle>
  <circle cx="194" cy="120" r="12.9" fill="#1C1C1A"><title>TUE 11:00 — 28 tickets</title></circle>
  <text x="92" y="300" font-size="7" font-weight="600" fill="#C6C5BF" text-anchor="middle" font-family="Inter, system-ui, sans-serif">8:00</text>
  <text x="126" y="300" font-size="7" font-weight="600" fill="#C6C5BF" text-anchor="middle" font-family="Inter, system-ui, sans-serif">9:00</text>
  <text x="160" y="300" font-size="7" font-weight="600" fill="#C6C5BF" text-anchor="middle" font-family="Inter, system-ui, sans-serif">10:00</text>
  <text x="194" y="300" font-size="7" font-weight="600" fill="#C6C5BF" text-anchor="middle" font-family="Inter, system-ui, sans-serif">11:00</text>
</g>
```

## 5. Tick ring / gauge

**Use when:** a share breakdown (ring) or a 0–100% progress reading (gauge). One tick equals one percent.

**Ring math:** 100 ticks, tick `i` angle `= i*3.6 - 90`, inner radius `74`, outer length `11 + rnd(i+1, s)*7`. Inked ticks use the ink color; missing ticks stay `#C6C5BF`. Label each segment at the mid-angle with a dashed leader; anchor the label `start` when `cos > .3`, `end` when `cos < -.3`, else `middle`.

**Gauge math:** 100 ticks over 210° starting at `-195°`, inner radius `104`. Inked ticks are long (`13 + rnd*6`) and ink-colored; missing ticks are short (`5 + rnd*2.5`) and faint. Markers at 25/50/75/100 sit 8px inside the radius; the reading sits at the center.

The snippet below draws every fifth tick of a gauge (20 ticks) so it stays readable here. In a real card, loop over all 100 ticks with the same formulas.

```svg
<g>
  <line x1="139.5" y1="222.9" x2="124.7" y2="226.9" stroke="#1C1C1A" stroke-width="1"><title>EARNED — tick 1</title></line>
  <line x1="136.3" y1="204.2" x2="119.8" y2="205.5" stroke="#1C1C1A" stroke-width="1"><title>EARNED — tick 2</title></line>
  <line x1="136.6" y1="185.1" x2="122.2" y2="183.6" stroke="#1C1C1A" stroke-width="1"><title>EARNED — tick 3</title></line>
  <line x1="140.3" y1="166.5" x2="123.7" y2="161.5" stroke="#1C1C1A" stroke-width="1"><title>EARNED — tick 4</title></line>
  <line x1="147.3" y1="148.8" x2="133.8" y2="141.9" stroke="#1C1C1A" stroke-width="1"><title>EARNED — tick 5</title></line>
  <line x1="157.5" y1="132.7" x2="146.5" y2="124.3" stroke="#1C1C1A" stroke-width="1"><title>EARNED — tick 6</title></line>
  <line x1="170.4" y1="118.7" x2="160.9" y2="108.1" stroke="#1C1C1A" stroke-width="1"><title>EARNED — tick 7</title></line>
  <line x1="185.7" y1="107.3" x2="176.7" y2="92.7" stroke="#1C1C1A" stroke-width="1"><title>EARNED — tick 8</title></line>
  <line x1="202.7" y1="98.9" x2="196.1" y2="81.7" stroke="#1C1C1A" stroke-width="1"><title>EARNED — tick 9</title></line>
  <line x1="221" y1="93.7" x2="218.4" y2="79.5" stroke="#1C1C1A" stroke-width="1"><title>EARNED — tick 10</title></line>
  <line x1="240" y1="92" x2="240" y2="78.5" stroke="#1C1C1A" stroke-width="1"><title>EARNED — tick 11</title></line>
  <line x1="259" y1="93.7" x2="261.7" y2="79.1" stroke="#1C1C1A" stroke-width="1"><title>EARNED — tick 12</title></line>
  <line x1="277.3" y1="98.9" x2="282.4" y2="85.4" stroke="#1C1C1A" stroke-width="1"><title>EARNED — tick 13</title></line>
  <line x1="294.3" y1="107.3" x2="301.6" y2="95.4" stroke="#1C1C1A" stroke-width="1"><title>EARNED — tick 14</title></line>
  <line x1="309.6" y1="118.7" x2="318.6" y2="108.7" stroke="#1C1C1A" stroke-width="1"><title>EARNED — tick 15</title></line>
  <line x1="322.5" y1="132.7" x2="326.5" y2="129.6" stroke="#C6C5BF" stroke-width="0.8"><title>MISSING — tick 16</title></line>
  <line x1="332.7" y1="148.8" x2="338.1" y2="146" stroke="#C6C5BF" stroke-width="0.8"><title>MISSING — tick 17</title></line>
  <line x1="339.7" y1="166.5" x2="346.1" y2="164.6" stroke="#C6C5BF" stroke-width="0.8"><title>MISSING — tick 18</title></line>
  <line x1="343.4" y1="185.1" x2="349.1" y2="184.5" stroke="#C6C5BF" stroke-width="0.8"><title>MISSING — tick 19</title></line>
  <line x1="343.7" y1="204.2" x2="350.5" y2="204.7" stroke="#C6C5BF" stroke-width="0.8"><title>MISSING — tick 20</title></line>
  <circle cx="163.8" cy="137.6" r="1" fill="#4A4944"/>
  <text x="174.2" y="148.5" font-size="7.5" font-weight="700" fill="#B0AFA9" text-anchor="middle" font-family="Inter, system-ui, sans-serif">25</text>
  <circle cx="240" cy="100" r="1" fill="#4A4944"/>
  <text x="240" y="116" font-size="7.5" font-weight="700" fill="#B0AFA9" text-anchor="middle" font-family="Inter, system-ui, sans-serif">50</text>
  <circle cx="316.2" cy="137.6" r="1" fill="#4A4944"/>
  <text x="305.8" y="148.5" font-size="7.5" font-weight="700" fill="#B0AFA9" text-anchor="middle" font-family="Inter, system-ui, sans-serif">75</text>
  <circle cx="332.7" cy="220.8" r="1" fill="#4A4944"/>
  <text x="320.2" y="220.5" font-size="7.5" font-weight="700" fill="#B0AFA9" text-anchor="middle" font-family="Inter, system-ui, sans-serif">100</text>
  <text x="240" y="198" font-size="40" font-weight="800" fill="#1C1C1A" text-anchor="middle" letter-spacing="-.03em" font-family="Inter, system-ui, sans-serif">73%</text>
  <text x="240" y="218" font-size="8" font-weight="600" fill="#8F8E88" text-anchor="middle" letter-spacing=".1em" font-family="Inter, system-ui, sans-serif">27 TICKS TO GO</text>
</g>
```

## 6. Dumbbell

**Use when:** two time points per category (before/after, plan/actual). One bead equals one real unit when the difference is countable.

**Math:** `x(m) = 132 + m * 7.6`, rows 42px apart. Hollow circle at the before value, solid at the after value, a 1px connector between them. Beads between the circles only when the delta is countable. Label the after value 12px to the left (anchor `end`), the before value 12px to the right.

```svg
<g>
  <text x="116" y="99" font-size="8" font-weight="700" fill="#6A6963" text-anchor="end" letter-spacing=".08em" font-family="Inter, system-ui, sans-serif">INVITE FLOW</text>
  <line x1="177.6" y1="96" x2="238.4" y2="96" stroke="#DEDDD6" stroke-width="1"/>
  <circle cx="181.4" cy="96" r="1.7" fill="#1C1C1A" opacity="0.9"/>
  <circle cx="189" cy="96" r="1.7" fill="#1C1C1A" opacity="0.7"/>
  <circle cx="196.6" cy="96" r="1.7" fill="#1C1C1A" opacity="0.8"/>
  <circle cx="204.2" cy="96" r="1.7" fill="#1C1C1A" opacity="1"/>
  <circle cx="211.8" cy="96" r="1.7" fill="#1C1C1A" opacity="0.9"/>
  <circle cx="219.4" cy="96" r="1.7" fill="#1C1C1A" opacity="0.6"/>
  <circle cx="227" cy="96" r="1.7" fill="#1C1C1A" opacity="0.9"/>
  <circle cx="234.6" cy="96" r="1.7" fill="#1C1C1A" opacity="0.7"/>
  <circle cx="238.4" cy="96" r="5" fill="#F0EFEB" stroke="#1C1C1A" stroke-width="1.2"><title>INVITE FLOW — before 14 min</title></circle>
  <circle cx="177.6" cy="96" r="5" fill="#1C1C1A"><title>INVITE FLOW — now 6 min</title></circle>
  <text x="250.4" y="99" font-size="7.5" font-weight="600" fill="#C6C5BF" font-family="Inter, system-ui, sans-serif">14</text>
  <text x="165.6" y="99" font-size="8.5" font-weight="800" fill="#1C1C1A" text-anchor="end" font-family="Inter, system-ui, sans-serif">6</text>
  <text x="116" y="141" font-size="8" font-weight="700" fill="#6A6963" text-anchor="end" letter-spacing=".08em" font-family="Inter, system-ui, sans-serif">TEAM SETUP</text>
  <line x1="200.4" y1="138" x2="276.4" y2="138" stroke="#DEDDD6" stroke-width="1"/>
  <circle cx="204.2" cy="138" r="1.7" fill="#1C1C1A" opacity="0.7"/>
  <circle cx="211.8" cy="138" r="1.7" fill="#1C1C1A" opacity="0.8"/>
  <circle cx="219.4" cy="138" r="1.7" fill="#1C1C1A" opacity="0.8"/>
  <circle cx="227" cy="138" r="1.7" fill="#1C1C1A" opacity="0.8"/>
  <circle cx="234.6" cy="138" r="1.7" fill="#1C1C1A" opacity="0.9"/>
  <circle cx="242.2" cy="138" r="1.7" fill="#1C1C1A" opacity="0.6"/>
  <circle cx="249.8" cy="138" r="1.7" fill="#1C1C1A" opacity="0.6"/>
  <circle cx="257.4" cy="138" r="1.7" fill="#1C1C1A" opacity="1"/>
  <circle cx="265" cy="138" r="1.7" fill="#1C1C1A" opacity="1"/>
  <circle cx="272.6" cy="138" r="1.7" fill="#1C1C1A" opacity="0.7"/>
  <circle cx="276.4" cy="138" r="5" fill="#F0EFEB" stroke="#1C1C1A" stroke-width="1.2"><title>TEAM SETUP — before 19 min</title></circle>
  <circle cx="200.4" cy="138" r="5" fill="#1C1C1A"><title>TEAM SETUP — now 9 min</title></circle>
  <text x="288.4" y="141" font-size="7.5" font-weight="600" fill="#C6C5BF" font-family="Inter, system-ui, sans-serif">19</text>
  <text x="188.4" y="141" font-size="8.5" font-weight="800" fill="#1C1C1A" text-anchor="end" font-family="Inter, system-ui, sans-serif">9</text>
  <line x1="132" y1="164" x2="452" y2="164" stroke="#DEDDD6" stroke-width=".8"/>
  <line x1="132" y1="160" x2="132" y2="168" stroke="#C6C5BF" stroke-width=".7"/>
  <text x="132" y="180" font-size="7.5" font-weight="700" fill="#B0AFA9" text-anchor="middle" font-family="Inter, system-ui, sans-serif">0</text>
  <line x1="208" y1="160" x2="208" y2="168" stroke="#C6C5BF" stroke-width=".7"/>
  <text x="208" y="180" font-size="7.5" font-weight="700" fill="#B0AFA9" text-anchor="middle" font-family="Inter, system-ui, sans-serif">10</text>
  <line x1="284" y1="160" x2="284" y2="168" stroke="#C6C5BF" stroke-width=".7"/>
  <text x="284" y="180" font-size="7.5" font-weight="700" fill="#B0AFA9" text-anchor="middle" font-family="Inter, system-ui, sans-serif">20</text>
  <line x1="360" y1="160" x2="360" y2="168" stroke="#C6C5BF" stroke-width=".7"/>
  <text x="360" y="180" font-size="7.5" font-weight="700" fill="#B0AFA9" text-anchor="middle" font-family="Inter, system-ui, sans-serif">30</text>
</g>
```

## 7. Waterfall

**Use when:** a total is decomposed by additions and subtractions in ≤6 steps.

**Math:** keep a running level. A total row starts at 0; an add row spans `[level, level+v]`; a take row spans `[level+v, level]` and is dashed. Connect the running level to the next column with a dashed hairline at `level` height. `step = 5` px per unit, `halfWidth = 13`.

```svg
<g>
  <line x1="38.3" y1="318" x2="65.7" y2="318" stroke="#1C1C1A" stroke-width="1" opacity="0.8"><title>GROSS — $9k</title></line>
  <line x1="39.3" y1="300" x2="64.7" y2="300" stroke="#1C1C1A" stroke-width="1" opacity="0.9"><title>GROSS</title></line>
  <line x1="39.7" y1="282" x2="64.3" y2="282" stroke="#1C1C1A" stroke-width="1" opacity="0.9"><title>GROSS</title></line>
  <line x1="38.2" y1="264" x2="65.8" y2="264" stroke="#1C1C1A" stroke-width="1" opacity="0.7"><title>GROSS</title></line>
  <line x1="38.5" y1="246" x2="65.5" y2="246" stroke="#1C1C1A" stroke-width="1" opacity="0.8"><title>GROSS</title></line>
  <line x1="39.7" y1="228" x2="64.3" y2="228" stroke="#1C1C1A" stroke-width="1" opacity="0.7"><title>GROSS</title></line>
  <line x1="37.9" y1="210" x2="66.1" y2="210" stroke="#1C1C1A" stroke-width="1" opacity="0.9"><title>GROSS</title></line>
  <line x1="39.8" y1="192" x2="64.2" y2="192" stroke="#1C1C1A" stroke-width="1" opacity="0.7"><title>GROSS</title></line>
  <line x1="39.6" y1="174" x2="64.4" y2="174" stroke="#1C1C1A" stroke-width="1" opacity="0.8"><title>GROSS</title></line>
  <line x1="68" y1="156" x2="112" y2="156" stroke="#C6C5BF" stroke-width=".7" stroke-dasharray="2 3"/>
  <text x="52" y="147" font-size="11.5" font-weight="800" fill="#1C1C1A" text-anchor="middle" font-family="Inter, system-ui, sans-serif">$9k</text>
  <text x="52" y="336" font-size="7" font-weight="700" fill="#8F8E88" text-anchor="middle" letter-spacing=".07em" font-family="Inter, system-ui, sans-serif">GROSS</text>
  <line x1="115.3" y1="192" x2="140.7" y2="192" stroke="#8F8E88" stroke-width="1" stroke-dasharray="2.5 2.5" opacity=".75"/>
  <line x1="114.8" y1="174" x2="141.2" y2="174" stroke="#8F8E88" stroke-width="1" stroke-dasharray="2.5 2.5" opacity=".75"/>
  <line x1="144" y1="192" x2="188" y2="192" stroke="#C6C5BF" stroke-width=".7" stroke-dasharray="2 3"/>
  <text x="128" y="147" font-size="10" font-weight="800" fill="#4A4944" text-anchor="middle" font-family="Inter, system-ui, sans-serif">−2</text>
  <text x="128" y="336" font-size="7" font-weight="700" fill="#8F8E88" text-anchor="middle" letter-spacing=".07em" font-family="Inter, system-ui, sans-serif">DISCOUNT</text>
  <line x1="190.9" y1="246" x2="217.1" y2="246" stroke="#8F8E88" stroke-width="1" stroke-dasharray="2.5 2.5" opacity=".75"/>
  <line x1="190.8" y1="228" x2="217.2" y2="228" stroke="#8F8E88" stroke-width="1" stroke-dasharray="2.5 2.5" opacity=".75"/>
  <line x1="190.5" y1="210" x2="217.5" y2="210" stroke="#8F8E88" stroke-width="1" stroke-dasharray="2.5 2.5" opacity=".75"/>
  <line x1="220" y1="246" x2="264" y2="246" stroke="#C6C5BF" stroke-width=".7" stroke-dasharray="2 3"/>
  <text x="204" y="183" font-size="10" font-weight="800" fill="#4A4944" text-anchor="middle" font-family="Inter, system-ui, sans-serif">−3</text>
  <text x="204" y="336" font-size="7" font-weight="700" fill="#8F8E88" text-anchor="middle" letter-spacing=".07em" font-family="Inter, system-ui, sans-serif">COGS</text>
  <line x1="265.9" y1="318" x2="294.1" y2="318" stroke="#1C1C1A" stroke-width="1" opacity="0.6"><title>NET — $4k</title></line>
  <line x1="266.8" y1="300" x2="293.2" y2="300" stroke="#1C1C1A" stroke-width="1" opacity="1"><title>NET</title></line>
  <line x1="266.2" y1="282" x2="293.8" y2="282" stroke="#1C1C1A" stroke-width="1" opacity="0.7"><title>NET</title></line>
  <line x1="266.5" y1="264" x2="293.5" y2="264" stroke="#1C1C1A" stroke-width="1" opacity="0.8"><title>NET</title></line>
  <text x="280" y="237" font-size="11.5" font-weight="800" fill="#1C1C1A" text-anchor="middle" font-family="Inter, system-ui, sans-serif">$4k</text>
  <text x="280" y="336" font-size="7" font-weight="700" fill="#8F8E88" text-anchor="middle" letter-spacing=".07em" font-family="Inter, system-ui, sans-serif">NET</text>
  <line x1="26" y1="323" x2="454" y2="323" stroke="#DEDDD6" stroke-width=".8"/>
</g>
```

## 8. Plumb scatter

**Use when:** two numeric dimensions and ≤20 records; the reader should trace each point back to both axes.

**Math:** map x and y with `scale()`. Draw a dashed 0.5px crosshair from the point to each axis. Label points above the dot; skip labels that collide (keep the extremes). Crosshair lines are `1 3` dashed.

```svg
<g>
  <line x1="54" y1="286" x2="440" y2="286" stroke="#DEDDD6" stroke-width=".6" stroke-dasharray="1 4"/>
  <text x="48" y="289" font-size="7" font-weight="600" fill="#C6C5BF" text-anchor="end" font-family="Inter, system-ui, sans-serif">50</text>
  <line x1="54" y1="245.6" x2="440" y2="245.6" stroke="#DEDDD6" stroke-width=".6" stroke-dasharray="1 4"/>
  <text x="48" y="248.6" font-size="7" font-weight="600" fill="#C6C5BF" text-anchor="end" font-family="Inter, system-ui, sans-serif">60</text>
  <line x1="54" y1="205.2" x2="440" y2="205.2" stroke="#DEDDD6" stroke-width=".6" stroke-dasharray="1 4"/>
  <text x="48" y="208.2" font-size="7" font-weight="600" fill="#C6C5BF" text-anchor="end" font-family="Inter, system-ui, sans-serif">70</text>
  <line x1="54" y1="164.8" x2="440" y2="164.8" stroke="#DEDDD6" stroke-width=".6" stroke-dasharray="1 4"/>
  <text x="48" y="167.8" font-size="7" font-weight="600" fill="#C6C5BF" text-anchor="end" font-family="Inter, system-ui, sans-serif">80</text>
  <line x1="54" y1="124.4" x2="440" y2="124.4" stroke="#DEDDD6" stroke-width=".6" stroke-dasharray="1 4"/>
  <text x="48" y="127.4" font-size="7" font-weight="600" fill="#C6C5BF" text-anchor="end" font-family="Inter, system-ui, sans-serif">90</text>
  <line x1="54" y1="84" x2="440" y2="84" stroke="#DEDDD6" stroke-width=".6" stroke-dasharray="1 4"/>
  <text x="48" y="87" font-size="7" font-weight="600" fill="#C6C5BF" text-anchor="end" font-family="Inter, system-ui, sans-serif">100</text>
  <line x1="62" y1="189" x2="114.5" y2="189" stroke="#C6C5BF" stroke-width=".5" stroke-dasharray="1 3"/>
  <line x1="114.5" y1="189" x2="114.5" y2="286" stroke="#C6C5BF" stroke-width=".5" stroke-dasharray="1 3"/>
  <circle cx="114.5" cy="189" r="4.4" fill="#1C1C1A"><title>B — $18, score 74</title></circle>
  <text x="114.5" y="178" font-size="7" font-weight="700" fill="#8F8E88" text-anchor="middle" font-family="Inter, system-ui, sans-serif">B</text>
  <line x1="62" y1="156.7" x2="161.8" y2="156.7" stroke="#C6C5BF" stroke-width=".5" stroke-dasharray="1 3"/>
  <line x1="161.8" y1="156.7" x2="161.8" y2="286" stroke="#C6C5BF" stroke-width=".5" stroke-dasharray="1 3"/>
  <circle cx="161.8" cy="156.7" r="4.4" fill="#1C1C1A"><title>D — $27, score 82</title></circle>
  <text x="161.8" y="145.7" font-size="7" font-weight="700" fill="#8F8E88" text-anchor="middle" font-family="Inter, system-ui, sans-serif">D</text>
  <line x1="62" y1="168.8" x2="277.3" y2="168.8" stroke="#C6C5BF" stroke-width=".5" stroke-dasharray="1 3"/>
  <line x1="277.3" y1="168.8" x2="277.3" y2="286" stroke="#C6C5BF" stroke-width=".5" stroke-dasharray="1 3"/>
  <circle cx="277.3" cy="168.8" r="6" fill="#1C1C1A"><title>H — $49, score 79</title></circle>
  <text x="277.3" y="157.8" font-size="7" font-weight="700" fill="#8F8E88" text-anchor="middle" font-family="Inter, system-ui, sans-serif">H</text>
  <line x1="62" y1="290" x2="440" y2="290" stroke="#DEDDD6" stroke-width=".8"/>
  <text x="72.5" y="306" font-size="7" font-weight="600" fill="#C6C5BF" text-anchor="middle" font-family="Inter, system-ui, sans-serif">$10</text>
  <text x="177.5" y="306" font-size="7" font-weight="600" fill="#C6C5BF" text-anchor="middle" font-family="Inter, system-ui, sans-serif">$30</text>
  <text x="282.5" y="306" font-size="7" font-weight="600" fill="#C6C5BF" text-anchor="middle" font-family="Inter, system-ui, sans-serif">$50</text>
  <text x="387.5" y="306" font-size="7" font-weight="600" fill="#C6C5BF" text-anchor="middle" font-family="Inter, system-ui, sans-serif">$70</text>
</g>
```

## 9. Full-width variant

When a chart is alone on the line, use `960 × 420`: `plotX0 = 60`, `plotX1 = 900`, `plotY0 = 90`, `plotY1 = 330`, title 22px at `(40, 48)`, subtitle 12.5px at `(40, 70)`, source 8px at `y = 396`. Minimum font stays 5.5px. Everything else is identical.

## 10. Final checks before writing the fence

- Every number has a visible mark, and every mark has a `<title>`.
- Bars start at zero; areas use `sqrt`; no axis break.
- The headline states the conclusion; the subtitle states legend, period, and unit.
- Adjacent labels are ≥6px apart; the smallest font is ≥6.5px (half) or ≥5.5px (full).
- `&`, `<`, `>` are escaped; every tag is closed; the root has `viewBox` and `role="img"`.
- No `<script>`, `<foreignObject>`, external `href`, `url()`, font, or image.
- Keep the whole chart under ~120 elements; if it needs more, the chart is trying to say too much.
