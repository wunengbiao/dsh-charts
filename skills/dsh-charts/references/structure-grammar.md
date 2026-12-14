# SVG structure grammar

Recipes for the `dsh-charts` skill. Structure diagrams ship as hand-written SVG. Each recipe below is a complete card: copy it into a ` ```svg ` fence, then replace labels and coordinates while keeping the geometry.

Shared rules live in `SKILL.md` §3–§6. This file covers the four-piece card, primitives and label math, then five worked cards: state machine, sequence, layered architecture, hierarchy tree, Gantt.

**Mermaid is the exception.** Only a small, simple flowchart, state diagram, or sequence diagram may use a ` ```mermaid ` fence, and only when it clears every gate in `SKILL.md` §3: ≤8 nodes, ≤10 edges or messages, ≤3 levels deep, every label ≤16 full-width character equivalents, one main line or shallow branch, and no subgraphs, swimlanes, groups, or long cross-links. Class, ER, Gantt, timeline, mind map, architecture, quadrant, Sankey, treemap, and hierarchy diagrams are SVG even when tiny. Every example here is SVG; use these recipes when the mermaid gate fails or you are unsure.

## 0. Canvas and the four-piece card

```
viewBox="0 0 W H"  width="100%"  role="img"      no fixed pixel width or height
  <title>  accessible name — the same conclusion as the visible headline
  <desc>   one sentence: reading direction + notation
  <defs>   local markers only; every id prefixed with the figure slug
  <rect x="0" y="0" width="W" height="H" rx="24" fill="#F0EFEB"/>   opaque paper, whole viewBox
  headline  x=40  y=48   22px / 700  letter-spacing -.02em  fill #1C1C1A
  subtitle  x=40  y=70   12.5px / 400  fill #8F8E88    legend · reading rule · scope, one line
  diagram   x=40…920, y≈88…H−60
  source    x=W/2  y=H−24  8px / 600  uppercase, letter-spacing .12em, fill #C6C5BF, text-anchor middle
```

- Default to `960 × 420`; grow the height when rows need room (the sequence card uses `960 × 460`) rather than shrinking type. A half-width card reuses `chart-grammar.md`'s `480 × 356` geometry at 17/11/7px. Keep 40px side margins, 24px paper radius, and the source line at `y = H − 24`.
- Wrap the card body after the background in one `<g font-family="Inter, system-ui, -apple-system, 'PingFang SC', 'Microsoft YaHei', sans-serif" fill="#1C1C1A">`; children inherit the stack and ink.
- Four pieces, always: **conclusion headline + subtitle (legend, scope, how to read it) + diagram + source/scope line**. The headline states the finding, never the diagram type.
- Flat only: no border, shadow, gradient, glow, filter, pattern, or 3D. One fence = one diagram = one conclusion.
- Stay under ~120 graphical elements. If the idea needs more, it needs another card, not smaller type.
- Mono grays only. Every example in this file uses these tokens:

| Role | Value |
| --- | --- |
| ink — headline, node outline and text, critical path, primary connector | `#1C1C1A` |
| strong secondary — connector labels, supporting text | `#4A4944` (or `#6A6963`) |
| secondary — subtitle, supporting bars, tree connectors, secondary outlines | `#8F8E88` |
| auxiliary — source line, lifelines, faint marks | `#C6C5BF` |
| grid / zone fill — layer bands, rules, gridlines | `#DEDDD6` |
| paper — card and node fill, text on ink | `#F0EFEB` |

## 1. Primitives and coordinates

### Node box

A standard node: paper fill, 1.4px ink outline, `rx=12`, centered 16px/600 label with the baseline at `cy + 5.6`.

```xml
<rect x="104" y="152" width="180" height="68" rx="12" fill="#F0EFEB" stroke="#1C1C1A" stroke-width="1.4"><title>State: Draft</title></rect>
<text x="194" y="191.5" font-size="16" font-weight="600" text-anchor="middle">Draft</text>
```

- **Sizes.** Compact leaf or list node: `h=34–44`, `rx=8–12`. Standard node: `h=50–68`, `rx=10–14`. Terminal state: a pill, `rx = height/2`. Vary `rx` only by role.
- **Baseline.** Put the text baseline at `cy + 0.35 × fontSize` (13.5px → +4.7, 14px → +4.9, 16px → +5.6); don't rely on `dominant-baseline`. Center short node names with `text-anchor="middle"` at `cx`; left-align list, tree, and table text at `x + 16…18`.
- **Tone carries hierarchy, not hue.** Default node = paper fill + ink outline. Emphasis node (focal step, gateway, root) = ink fill + paper text. Supporting node (leaf, data store, client) = paper fill + `#8F8E88` outline. Keep 3–4 gray levels at most.
- **Two-line node.** Main label at `cy − 2` (14px/700) and sublabel at `cy + 12` (9px/500, `#C6C5BF` on ink or `#8F8E88` on paper); give the box at least 42px height.
- **Zone / layer band.** Draw the zone first: rounded rect `rx=16`, fill `#DEDDD6`; pad 10–12px above and below its nodes; reserve a 90–120px label gutter on the left. Zone label: 10.5px/700, letter-spacing `.12em`, `#4A4944`, vertically centered on the node row.
- **Rules and grids.** Reference lines `#DEDDD6` at 0.8px. A data or connector line is heavier (1.4–1.6px ink or `#4A4944`); a gate/today line is 1px dashed at ≤55% opacity. No row striping, no per-node shadows.

### Label width math

Measure before placing; never let text approach an edge.

```
w(text, size) ≈ size × (1.0 × fullWidth + 0.62 × capsDigits + 0.55 × lowercase + 0.3 × spaces)
               + letterSpacing × (chars − 1)            → then add ~8px safety
```

- Chinese / full-width punctuation ≈ 1.0em; uppercase and digits ≈ 0.62–0.68em; lowercase ≈ 0.55em; spaces ≈ 0.3em. When unsure, round up.
- Node width `W ≥ w(label) + 2 × padding` with **14–18px horizontal padding per side**. Example: "Reconciliation job" (18 chars) at 13.5px/600 averages ≈ 0.56em → 136px of ink; the Gantt label column runs x=40…260 (220px) so the label plus the right-aligned week range both fit.
- Connector labels are 10.5–11.5px and must fit the clear span between boxes. If the wording is wider than the gap, shorten the label — never shrink the arrow gap or the type.
- One line per node label. Three lines of prose belong in the subtitle or a paragraph, not in a box.
- **Floor and grid.** Hard minimum is 5.5px on a 960-wide card; this file's smallest diagram label is 9px and its source line is 8px. Prefer 4px multiples for boxes and gutters; scaled axes may land on `.5` (Gantt weeks, 77.5px apart).

### Connectors and local arrow markers

Define only the markers you need inside `<defs>`, scope their ids by figure, and reference them with `url(#id)`.

```xml
<defs>
  <marker id="flow-arrow" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto">
    <path d="M0 1 L10 5 L0 9 Z" fill="#1C1C1A"/>
  </marker>
</defs>
<line x1="284" y1="186" x2="408" y2="186" stroke="#1C1C1A" stroke-width="1.6" marker-end="url(#flow-arrow)"/>
```

- `markerUnits="userSpaceOnUse"` keeps the head 9px regardless of stroke width. `refX="10"` puts the tip on the path end, so end the path exactly on the target edge (`x2 = target.x`) and start at the source edge midpoint (`x1 = source.x + width`).
- One marker per color: a dashed `#4A4944` reply gets its own marker with that fill. Avoid `context-stroke` (uneven support) and CSS `marker` rules.
- **Ids are page-global.** Prefix every id with the figure slug (`flow-arrow`, `seq-arrow`, `seq-reply`, `arch-arrow`); two inline cards that both define `id="arrow"` will collide. Allow only local fragment URLs to those defs — no external `href`, font, or image.
- Standard connector: `fill="none"`, stroke 1.4–1.6, `stroke-linecap="round"`, `stroke-linejoin="round"`. Hierarchy-tree connectors carry no arrowhead: they show structure, not direction.
- **Orthogonal routing.** `M x1 y1 V midY H x2 V y2` (or `H` first); keep bends in shared mid-gaps and leave ≥16px between parallel tracks. Rounded elbows use a quadratic of radius 8–10, e.g. `V252 Q500 262 490 262 H204 Q194 262 194 252 V220`. When one node fans out, reuse one trunk (`M526 210 V226 H274 V242`, `M526 210 V226 H778 V242`); overlap on the shared segment is intended. Never route through another node; if two connectors must cross, make it one 90° crossing, not several diagonals.
- **Where the label sits.** Horizontal connector: centered on its clear span with the baseline at `y − 9` (11.5px text), ≥6px above the line. Vertical connector: `text-anchor="start"` at `x + 12`, baseline `y + 4`. Elbow connector: on the longest horizontal run, never on a corner. Keep arrowheads and corner arcs ≥8px clear of text. If a label has to sit over a line, add `paint-order="stroke" stroke="#F0EFEB" stroke-width="3"` — but moving it is better.

### Avoidance rules (hard)

- Node side padding ≥14px, top/bottom padding ≥9px. Two boxes never closer than 24px; standard rows ≥44px apart (tree leaves are 34px tall with an 18px gap).
- Arrowheads point at an edge midpoint and stay ≥6px from any text. Never aim a tip at a label or into a corner.
- Edge labels live outside boxes, on the clear span between them, and never overlap another label, a lifeline, a gridline intersection, or a marker. A label may cross no line at all; if it would, relocate it.
- Source line keeps ≥20px clearance from the lowest diagram element; the subtitle keeps the same from the topmost.
- When a collision appears: shorten the label → widen the node (if the grid allows) → remove a secondary label. Never fix it by overlapping elements or shrinking below the floor.

## 2. State machine / flowchart

**Use when:** a process has 3–7 states or decisions and the reader should follow one main path, optionally with one loop-back. This card has 4 states and 4 transitions — small enough for the mermaid gate, yet still hand-written so the return path and trigger labels land exactly where the reading order expects them. Use this SVG recipe whenever the mermaid gate is not met.

**Layout math:** main row center `y=186`, second row center `y=316`; boxes `h=68`, `rx=12`. Start dot `(72,186)`, `r=7`; Draft `x=104…284` (cx 194); In review `x=408…592` (cx 500); Approved and Deployed `x=716…892` (cx 804). Horizontal arrows sit on the row centerline: from the previous box's right edge to the next box's left edge; gaps are 124px and labels are centered in the gap with baseline `y − 11`. The 124px gap also holds the longest label, "two approvals". The change-request loop drops from In review's bottom midpoint `(500,220)` to `y=262`, runs left to Draft's centerline `(194)`, and rises into Draft's bottom edge; elbow radius 10. Its label is centered on the horizontal run at `(347,251)`. Approved drops straight down at `x=804` to Deployed's top edge; its label is offset 12px right of the arrow. Start = 7px ink dot, terminal = ink-filled box with paper text, arrowheads 9px.

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 420" width="100%" role="img">
  <title>Nothing ships until two approvals clear review</title>
  <desc>Review state machine: a Draft is submitted to In review, which either loops back to Draft when changes are requested or moves through Approved to the Deployed state.</desc>
  <defs>
    <marker id="flow-arrow" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto">
      <path d="M0 1 L10 5 L0 9 Z" fill="#1C1C1A"/>
    </marker>
  </defs>
  <rect width="960" height="420" rx="24" fill="#F0EFEB"/>
  <g font-family="Inter, system-ui, -apple-system, 'PingFang SC', 'Microsoft YaHei', sans-serif" fill="#1C1C1A">
    <text x="40" y="48" font-size="22" font-weight="700" letter-spacing="-.02em">Nothing ships until two approvals clear review</text>
    <text x="40" y="70" font-size="12.5" font-weight="400" fill="#8F8E88">Review state machine · arrow label = trigger · a change request loops back to Draft</text>

    <circle cx="72" cy="186" r="7" fill="#1C1C1A"><title>Start</title></circle>
    <line x1="79" y1="186" x2="104" y2="186" stroke="#1C1C1A" stroke-width="1.6" marker-end="url(#flow-arrow)"/>

    <line x1="284" y1="186" x2="408" y2="186" stroke="#1C1C1A" stroke-width="1.6" marker-end="url(#flow-arrow)"><title>Submit the draft for review</title></line>
    <text x="346" y="175" font-size="11.5" font-weight="600" text-anchor="middle" fill="#4A4944">submit</text>

    <line x1="592" y1="186" x2="716" y2="186" stroke="#1C1C1A" stroke-width="1.6" marker-end="url(#flow-arrow)"><title>Two approvals approve the change</title></line>
    <text x="654" y="175" font-size="11.5" font-weight="600" text-anchor="middle" fill="#4A4944">two approvals</text>

    <line x1="804" y1="220" x2="804" y2="282" stroke="#1C1C1A" stroke-width="1.6" marker-end="url(#flow-arrow)"><title>Release the approved change</title></line>
    <text x="816" y="255" font-size="11.5" font-weight="600" fill="#4A4944">release</text>

    <path d="M500 220 V252 Q500 262 490 262 H204 Q194 262 194 252 V220" fill="none" stroke="#4A4944" stroke-width="1.5" stroke-linejoin="round" marker-end="url(#flow-arrow)"><title>Changes requested returns the draft to its author</title></path>
    <text x="347" y="251" font-size="11.5" font-weight="600" text-anchor="middle" fill="#4A4944">changes requested</text>

    <rect x="104" y="152" width="180" height="68" rx="12" fill="#F0EFEB" stroke="#1C1C1A" stroke-width="1.4"><title>State: Draft</title></rect>
    <text x="194" y="191.5" font-size="16" font-weight="600" text-anchor="middle">Draft</text>
    <rect x="408" y="152" width="184" height="68" rx="12" fill="#F0EFEB" stroke="#1C1C1A" stroke-width="1.4"><title>State: In review</title></rect>
    <text x="500" y="191.5" font-size="16" font-weight="600" text-anchor="middle">In review</text>
    <rect x="716" y="152" width="176" height="68" rx="12" fill="#F0EFEB" stroke="#1C1C1A" stroke-width="1.4"><title>State: Approved</title></rect>
    <text x="804" y="191.5" font-size="16" font-weight="600" text-anchor="middle">Approved</text>
    <rect x="716" y="282" width="176" height="68" rx="12" fill="#1C1C1A" stroke="#1C1C1A" stroke-width="1.4"><title>State: Deployed, terminal</title></rect>
    <text x="804" y="321.5" font-size="16" font-weight="700" text-anchor="middle" fill="#F0EFEB">Deployed</text>

    <text x="480" y="396" font-size="8" font-weight="600" letter-spacing=".12em" fill="#C6C5BF" text-anchor="middle">ILLUSTRATIVE STATE MACHINE · 4 STATES · 1 LOOP</text>
  </g>
</svg>
```

**Failure modes:** arrowheads stopping short of an edge or buried inside a box; labels sitting on the line; a loop routed across a node; every state filled ink (nothing leads the eye); paragraph-long trigger labels.

## 3. Sequence diagram

**Use when:** 3–5 participants exchange 4–8 ordered messages and the point is what happens first, what answers what, and how long the chain is. This card has 4 participants and 6 messages; write it as SVG so the participant order, return dashes, and numbering are intentional.

**Layout math:** `960 × 460`. Participants are 168×46 boxes at `y=98`, `rx=10`, centers `x = 120, 360, 600, 840` (240px apart, `box.x = cx − 84`). Emphasize the system under test (API gateway) with ink fill and paper text. Lifelines: dashed `3 5`, `#C6C5BF`, 1.2px, from the box bottom `y=144` to `y=382`. Messages start at `y=188` and step **36px**: `y_k = 188 + 36(k−1)`. Every arrow runs between lifeline centers, starts at the sender's x exactly, and ends at the receiver's x with a 9px head. Replies are `#4A4944` dashed `5 4` with a matching marker. **Message label:** 11.5px/600, centered at `(senderX + receiverX)/2`, baseline `y − 9`; call labels ink, reply labels `#4A4944`. **Number chip:** ink circle `r=9` on the line at `x = senderX ± 28` (toward the receiver), paper 10.5px/700 numeral at `y + 3.6`; it masks the line underneath. Chips are ink for calls and replies alike so the reading order stays obvious. Lifelines go behind everything; chips go after their line and before the label.

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 460" width="100%" role="img">
  <title>A single password check mints a 15-minute token</title>
  <desc>Sequence diagram with four participants: Browser, API gateway, Identity and Users DB. Browser sends POST /login to the API gateway; the gateway verifies the password with Identity; Identity loads the user and hash from Users DB, gets the user record back and returns a 15-minute token; the gateway replies with 200 and a session cookie.</desc>
  <defs>
    <marker id="seq-arrow" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto">
      <path d="M0 1 L10 5 L0 9 Z" fill="#1C1C1A"/>
    </marker>
    <marker id="seq-reply" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto">
      <path d="M0 1 L10 5 L0 9 Z" fill="#4A4944"/>
    </marker>
  </defs>
  <rect width="960" height="460" rx="24" fill="#F0EFEB"/>
  <g font-family="Inter, system-ui, -apple-system, 'PingFang SC', 'Microsoft YaHei', sans-serif" fill="#1C1C1A">
    <text x="40" y="48" font-size="22" font-weight="700" letter-spacing="-.02em">A single password check mints a 15-minute token</text>
    <text x="40" y="70" font-size="12.5" font-weight="400" fill="#8F8E88">Login sequence · solid = call, dashed = reply · numbers = call order</text>

    <line x1="120" y1="144" x2="120" y2="382" stroke="#C6C5BF" stroke-width="1.2" stroke-dasharray="3 5"/>
    <line x1="360" y1="144" x2="360" y2="382" stroke="#C6C5BF" stroke-width="1.2" stroke-dasharray="3 5"/>
    <line x1="600" y1="144" x2="600" y2="382" stroke="#C6C5BF" stroke-width="1.2" stroke-dasharray="3 5"/>
    <line x1="840" y1="144" x2="840" y2="382" stroke="#C6C5BF" stroke-width="1.2" stroke-dasharray="3 5"/>

    <rect x="36" y="98" width="168" height="46" rx="10" fill="#F0EFEB" stroke="#1C1C1A" stroke-width="1.3"><title>Participant: Browser</title></rect>
    <text x="120" y="126" font-size="14.5" font-weight="700" text-anchor="middle">Browser</text>
    <rect x="276" y="98" width="168" height="46" rx="10" fill="#1C1C1A" stroke="#1C1C1A" stroke-width="1.3"><title>Participant: API gateway — system under test</title></rect>
    <text x="360" y="126" font-size="14.5" font-weight="700" text-anchor="middle" fill="#F0EFEB">API gateway</text>
    <rect x="516" y="98" width="168" height="46" rx="10" fill="#F0EFEB" stroke="#1C1C1A" stroke-width="1.3"><title>Participant: Identity</title></rect>
    <text x="600" y="126" font-size="14.5" font-weight="700" text-anchor="middle">Identity</text>
    <rect x="756" y="98" width="168" height="46" rx="10" fill="#F0EFEB" stroke="#1C1C1A" stroke-width="1.3"><title>Participant: Users DB</title></rect>
    <text x="840" y="126" font-size="14.5" font-weight="700" text-anchor="middle">Users DB</text>

    <line x1="120" y1="188" x2="360" y2="188" stroke="#1C1C1A" stroke-width="1.5" marker-end="url(#seq-arrow)"><title>1 — Browser to API gateway: POST /login</title></line>
    <circle cx="148" cy="188" r="9" fill="#1C1C1A"/>
    <text x="148" y="191.6" font-size="10.5" font-weight="700" text-anchor="middle" fill="#F0EFEB">1</text>
    <text x="240" y="179" font-size="11.5" font-weight="600" text-anchor="middle">POST /login</text>

    <line x1="360" y1="224" x2="600" y2="224" stroke="#1C1C1A" stroke-width="1.5" marker-end="url(#seq-arrow)"><title>2 — API gateway to Identity: verify password</title></line>
    <circle cx="388" cy="224" r="9" fill="#1C1C1A"/>
    <text x="388" y="227.6" font-size="10.5" font-weight="700" text-anchor="middle" fill="#F0EFEB">2</text>
    <text x="480" y="215" font-size="11.5" font-weight="600" text-anchor="middle">verify password</text>

    <line x1="600" y1="260" x2="840" y2="260" stroke="#1C1C1A" stroke-width="1.5" marker-end="url(#seq-arrow)"><title>3 — Identity to Users DB: load the user and hash</title></line>
    <circle cx="628" cy="260" r="9" fill="#1C1C1A"/>
    <text x="628" y="263.6" font-size="10.5" font-weight="700" text-anchor="middle" fill="#F0EFEB">3</text>
    <text x="720" y="251" font-size="11.5" font-weight="600" text-anchor="middle">load user &amp; hash</text>

    <line x1="840" y1="296" x2="600" y2="296" stroke="#4A4944" stroke-width="1.5" stroke-dasharray="5 4" marker-end="url(#seq-reply)"><title>4 — Users DB returns the user record</title></line>
    <circle cx="812" cy="296" r="9" fill="#1C1C1A"/>
    <text x="812" y="299.6" font-size="10.5" font-weight="700" text-anchor="middle" fill="#F0EFEB">4</text>
    <text x="720" y="287" font-size="11.5" font-weight="600" text-anchor="middle" fill="#4A4944">user record</text>

    <line x1="600" y1="332" x2="360" y2="332" stroke="#4A4944" stroke-width="1.5" stroke-dasharray="5 4" marker-end="url(#seq-reply)"><title>5 — Identity returns a 15-minute token</title></line>
    <circle cx="572" cy="332" r="9" fill="#1C1C1A"/>
    <text x="572" y="335.6" font-size="10.5" font-weight="700" text-anchor="middle" fill="#F0EFEB">5</text>
    <text x="480" y="323" font-size="11.5" font-weight="600" text-anchor="middle" fill="#4A4944">token, 15 min</text>

    <line x1="360" y1="368" x2="120" y2="368" stroke="#4A4944" stroke-width="1.5" stroke-dasharray="5 4" marker-end="url(#seq-reply)"><title>6 — API gateway replies with 200 and a session cookie</title></line>
    <circle cx="332" cy="368" r="9" fill="#1C1C1A"/>
    <text x="332" y="371.6" font-size="10.5" font-weight="700" text-anchor="middle" fill="#F0EFEB">6</text>
    <text x="240" y="359" font-size="11.5" font-weight="600" text-anchor="middle" fill="#4A4944">200 + session cookie</text>

    <text x="480" y="436" font-size="8" font-weight="600" letter-spacing=".12em" fill="#C6C5BF" text-anchor="middle">ILLUSTRATIVE SEQUENCE · 4 PARTICIPANTS · 6 MESSAGES</text>
  </g>
</svg>
```

**Failure modes:** participants unevenly spaced (arrow lengths and labels become unpredictable); messages closer than ~34px so labels touch the arrow above; numbers drifting between lifelines instead of sitting on the arrow; returns drawn solid like calls; a message label crossing a lifeline it does not belong to.

## 4. Layered architecture

**Use when:** 6–10 components sit in named layers and the conclusion is about which component may reach which (one gateway in front of three services, one store per service). This is the case mermaid cannot lay out reliably — hand-written zones make the fan-out legible.

**Layout math:** `960 × 420`. Four layer bands: `x=40, w=880, h=58, rx=16`, tops `88, 160, 232, 304` (14px gaps). Band label in the 120px gutter at `x=60`, baseline `top + 33`. Three node columns: `x=160, 412, 664`, `w=228`, centers `274, 526, 778`; nodes are `h=38`, `rx=10`, y = band top + 10, label baseline `centerY + 4.7`. Clients occupy columns 1 and 3, services and stores all three columns. The gateway is a wider ink box `x=386…666` (280px, cx 526) centered in its band with a 9px/500 subline under the 14.5px/700 name. Tones: clients and stores use the `#8F8E88` outline, services the ink outline, the gateway ink fill.

Connector math (all `marker-end` on the local `arch-arrow`): client trunks fall to the gateway's centerline `y=189` and turn in to the gateway sides — `M274 136 V189 H386`, `M778 136 V189 H666`. Gateway out: one trunk from the box bottom `(526,210)` to the mid-gap `y=226`, fork left/right and enter each service's top midpoint at `y=242`; the middle service is a straight `M526 210 V242`. Service→store arrows are straight 34px verticals at `x=274/526/778` from `y=280` to `y=314`. Every head lands on a box edge midpoint; the fan-out shares its trunk so there are only three outbound paths, not three separate diagonal bundles.

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 420" width="100%" role="img">
  <title>One gateway fronts three services — only Billing reaches the ledger</title>
  <desc>Layered architecture: a web console and a mobile app call one API gateway, which routes to Sessions, Charts and Billing. Each service talks only to its own data store; only Billing reaches the Ledger DB.</desc>
  <defs>
    <marker id="arch-arrow" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto">
      <path d="M0 1 L10 5 L0 9 Z" fill="#1C1C1A"/>
    </marker>
  </defs>
  <rect width="960" height="420" rx="24" fill="#F0EFEB"/>
  <g font-family="Inter, system-ui, -apple-system, 'PingFang SC', 'Microsoft YaHei', sans-serif" fill="#1C1C1A">
    <text x="40" y="48" font-size="22" font-weight="700" letter-spacing="-.02em">One gateway fronts three services — only Billing reaches the ledger</text>
    <text x="40" y="70" font-size="12.5" font-weight="400" fill="#8F8E88">Request path · arrow = HTTPS call · shaded bands = layers · each service owns its store</text>

    <rect x="40" y="88" width="880" height="58" rx="16" fill="#DEDDD6"/>
    <rect x="40" y="160" width="880" height="58" rx="16" fill="#DEDDD6"/>
    <rect x="40" y="232" width="880" height="58" rx="16" fill="#DEDDD6"/>
    <rect x="40" y="304" width="880" height="58" rx="16" fill="#DEDDD6"/>
    <text x="60" y="121" font-size="10.5" font-weight="700" letter-spacing=".12em" fill="#4A4944">CLIENTS</text>
    <text x="60" y="193" font-size="10.5" font-weight="700" letter-spacing=".12em" fill="#4A4944">GATEWAY</text>
    <text x="60" y="265" font-size="10.5" font-weight="700" letter-spacing=".12em" fill="#4A4944">SERVICES</text>
    <text x="60" y="337" font-size="10.5" font-weight="700" letter-spacing=".12em" fill="#4A4944">DATA</text>

    <rect x="160" y="98" width="228" height="38" rx="10" fill="#F0EFEB" stroke="#8F8E88" stroke-width="1.3"><title>Client: Web console</title></rect>
    <text x="274" y="121.7" font-size="13.5" font-weight="600" text-anchor="middle">Web console</text>
    <rect x="664" y="98" width="228" height="38" rx="10" fill="#F0EFEB" stroke="#8F8E88" stroke-width="1.3"><title>Client: Mobile app</title></rect>
    <text x="778" y="121.7" font-size="13.5" font-weight="600" text-anchor="middle">Mobile app</text>

    <rect x="386" y="168" width="280" height="42" rx="10" fill="#1C1C1A" stroke="#1C1C1A" stroke-width="1.4"><title>API gateway — single entry point</title></rect>
    <text x="526" y="186.5" font-size="14.5" font-weight="700" text-anchor="middle" fill="#F0EFEB">API gateway</text>
    <text x="526" y="200.5" font-size="9" font-weight="500" letter-spacing=".04em" text-anchor="middle" fill="#C6C5BF">auth · rate limit · audit</text>

    <rect x="160" y="242" width="228" height="38" rx="10" fill="#F0EFEB" stroke="#1C1C1A" stroke-width="1.4"><title>Service: Sessions</title></rect>
    <text x="274" y="265.7" font-size="13.5" font-weight="600" text-anchor="middle">Sessions</text>
    <rect x="412" y="242" width="228" height="38" rx="10" fill="#F0EFEB" stroke="#1C1C1A" stroke-width="1.4"><title>Service: Charts</title></rect>
    <text x="526" y="265.7" font-size="13.5" font-weight="600" text-anchor="middle">Charts</text>
    <rect x="664" y="242" width="228" height="38" rx="10" fill="#F0EFEB" stroke="#1C1C1A" stroke-width="1.4"><title>Service: Billing</title></rect>
    <text x="778" y="265.7" font-size="13.5" font-weight="600" text-anchor="middle">Billing</text>

    <rect x="160" y="314" width="228" height="38" rx="10" fill="#F0EFEB" stroke="#8F8E88" stroke-width="1.3"><title>Data store: Redis</title></rect>
    <text x="274" y="337.7" font-size="13.5" font-weight="600" text-anchor="middle">Redis</text>
    <rect x="412" y="314" width="228" height="38" rx="10" fill="#F0EFEB" stroke="#8F8E88" stroke-width="1.3"><title>Data store: Object store</title></rect>
    <text x="526" y="337.7" font-size="13.5" font-weight="600" text-anchor="middle">Object store</text>
    <rect x="664" y="314" width="228" height="38" rx="10" fill="#F0EFEB" stroke="#8F8E88" stroke-width="1.3"><title>Data store: Ledger DB</title></rect>
    <text x="778" y="337.7" font-size="13.5" font-weight="600" text-anchor="middle">Ledger DB</text>

    <g fill="none" stroke="#1C1C1A" stroke-width="1.5" stroke-linejoin="round" marker-end="url(#arch-arrow)">
      <path d="M274 136 V189 H386"><title>Web console calls API gateway</title></path>
      <path d="M778 136 V189 H666"><title>Mobile app calls API gateway</title></path>
      <path d="M526 210 V226 H274 V242"><title>API gateway routes to Sessions</title></path>
      <path d="M526 210 V242"><title>API gateway routes to Charts</title></path>
      <path d="M526 210 V226 H778 V242"><title>API gateway routes to Billing</title></path>
      <path d="M274 280 V314"><title>Sessions reads and writes Redis</title></path>
      <path d="M526 280 V314"><title>Charts reads and writes Object store</title></path>
      <path d="M778 280 V314"><title>Billing writes the Ledger DB</title></path>
    </g>

    <text x="480" y="396" font-size="8" font-weight="600" letter-spacing=".12em" fill="#C6C5BF" text-anchor="middle">ILLUSTRATIVE ARCHITECTURE · 2 CLIENTS · 1 GATEWAY · 3 SERVICES · 3 STORES</text>
  </g>
</svg>
```

**Failure modes:** every component fronted by arrows (a hairball instead of a claim); zone labels colliding with the first node column (keep the 120px gutter); a gateway annotation placed on an elbow path; equal outline weight for clients, services, and stores (no reading hierarchy).

## 5. Hierarchy tree

**Use when:** the content is a containment hierarchy (sitemap, org chart, taxonomy, nested outline) with one root, two to four branches, and leaves. Left-to-right indentation keeps labels horizontal and readable; mermaid is not allowed for hierarchy at any size.

**Layout math:** `960 × 420`. Columns: root `x=56…220` (164px, `h=52`, `rx=26`, ink fill, paper 15px/700 text centered at `cx=138`), sections `x=280…484` (204×46, `rx=12`, paper fill + ink outline 1.3, label 14px/600 at `x+18`), leaves `x=540…900` (360×34, `rx=8`, paper fill + `#8F8E88` outline 1.2, label 12.5px/500 at `x+18`). Section centers: `y = 128, 230, 332` (102px pitch); leaf centers sit at `sectionCenter ± 26`, so pairs are `(102,154)`, `(204,256)`, `(306,358)` — a 18px gap between 34px leaves. Root center is `y=230`. Tree connectors are `#8F8E88`, 1.3px, `fill="none"`, `stroke-linejoin="round"`, with no arrowhead. Root→section elbows use the mid-x `250`: `M220 230 H250 V128 H280` (the middle section is a straight `H280`). Section→leaf elbows use mid-x `512`: `M484 128 H512 V102 H540`, etc. Every connector starts and ends at a box-edge midpoint. Text baselines: section `cy+4.9`, leaf `cy+4.4`, root `cy+5.2`.

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 420" width="100%" role="img">
  <title>Every answer sits two clicks from the help center home</title>
  <desc>Horizontal tree: the Help center home links to three sections — Getting started, Billing &amp; plans, and Security &amp; access — and each section holds two pages.</desc>
  <rect width="960" height="420" rx="24" fill="#F0EFEB"/>
  <g font-family="Inter, system-ui, -apple-system, 'PingFang SC', 'Microsoft YaHei', sans-serif" fill="#1C1C1A">
    <text x="40" y="48" font-size="22" font-weight="700" letter-spacing="-.02em">Every answer sits two clicks from the help center home</text>
    <text x="40" y="70" font-size="12.5" font-weight="400" fill="#8F8E88">Help center sitemap · root = home, middle = 3 sections, right = 6 pages · rightward = deeper</text>

    <g fill="none" stroke="#8F8E88" stroke-width="1.3" stroke-linejoin="round">
      <path d="M220 230 H250 V128 H280"/>
      <path d="M220 230 H280"/>
      <path d="M220 230 H250 V332 H280"/>
      <path d="M484 128 H512 V102 H540"/>
      <path d="M484 128 H512 V154 H540"/>
      <path d="M484 230 H512 V204 H540"/>
      <path d="M484 230 H512 V256 H540"/>
      <path d="M484 332 H512 V306 H540"/>
      <path d="M484 332 H512 V358 H540"/>
    </g>

    <rect x="56" y="204" width="164" height="52" rx="26" fill="#1C1C1A"><title>Root: Help center home</title></rect>
    <text x="138" y="235.2" font-size="15" font-weight="700" text-anchor="middle" fill="#F0EFEB">Help center</text>

    <rect x="280" y="105" width="204" height="46" rx="12" fill="#F0EFEB" stroke="#1C1C1A" stroke-width="1.3"><title>Section: Getting started</title></rect>
    <text x="298" y="132.9" font-size="14" font-weight="600">Getting started</text>
    <rect x="280" y="207" width="204" height="46" rx="12" fill="#F0EFEB" stroke="#1C1C1A" stroke-width="1.3"><title>Section: Billing &amp; plans</title></rect>
    <text x="298" y="234.9" font-size="14" font-weight="600">Billing &amp; plans</text>
    <rect x="280" y="309" width="204" height="46" rx="12" fill="#F0EFEB" stroke="#1C1C1A" stroke-width="1.3"><title>Section: Security &amp; access</title></rect>
    <text x="298" y="336.9" font-size="14" font-weight="600">Security &amp; access</text>

    <rect x="540" y="85" width="360" height="34" rx="8" fill="#F0EFEB" stroke="#8F8E88" stroke-width="1.2"><title>Page: Install the app</title></rect>
    <text x="558" y="106.4" font-size="12.5" font-weight="500">Install the app</text>
    <rect x="540" y="137" width="360" height="34" rx="8" fill="#F0EFEB" stroke="#8F8E88" stroke-width="1.2"><title>Page: Invite your team</title></rect>
    <text x="558" y="158.4" font-size="12.5" font-weight="500">Invite your team</text>
    <rect x="540" y="187" width="360" height="34" rx="8" fill="#F0EFEB" stroke="#8F8E88" stroke-width="1.2"><title>Page: Plans &amp; invoices</title></rect>
    <text x="558" y="208.4" font-size="12.5" font-weight="500">Plans &amp; invoices</text>
    <rect x="540" y="239" width="360" height="34" rx="8" fill="#F0EFEB" stroke="#8F8E88" stroke-width="1.2"><title>Page: Refund status</title></rect>
    <text x="558" y="260.4" font-size="12.5" font-weight="500">Refund status</text>
    <rect x="540" y="289" width="360" height="34" rx="8" fill="#F0EFEB" stroke="#8F8E88" stroke-width="1.2"><title>Page: Single sign-on</title></rect>
    <text x="558" y="310.4" font-size="12.5" font-weight="500">Single sign-on</text>
    <rect x="540" y="341" width="360" height="34" rx="8" fill="#F0EFEB" stroke="#8F8E88" stroke-width="1.2"><title>Page: Audit log export</title></rect>
    <text x="558" y="362.4" font-size="12.5" font-weight="500">Audit log export</text>

    <text x="480" y="396" font-size="8" font-weight="600" letter-spacing=".12em" fill="#C6C5BF" text-anchor="middle">ILLUSTRATIVE SITEMAP · 9 NODES · 3 LEVELS</text>
  </g>
</svg>
```

**Failure modes:** leaves colliding vertically (keep a ≥16px gap); elbow verticals landing inside a box instead of the gutter (use the shared mid-x `512`); a root/section/leaf label wider than its column; arrowheads on a hierarchy connector (they imply flow); mixing depth-first order with alphabetical labels.

## 6. Gantt chart

**Use when:** workstreams have start/end weeks and the conclusion is about sequence, overlap, and a gate or hand-off. Bars encode duration on a shared week axis; the left column carries names, week ranges, and priority.

**Layout math:** `960 × 420`. Axis: `x0=280`, 8 weeks at `77.5px` → boundaries `280, 357.5, 435, 512.5, 590, 667.5, 745, 822.5, 900`; week centers `318.75 + 77.5(i−1)` for labels `W1…W8` at baseline `y=99`. Header column label `WORKSTREAM` at `x=40, y=99` (9px/700, `.12em`, `#8F8E88`). Header rule at `y=112`, bottom rule at `y=352`, vertical gridlines from `112` to `352` in `#DEDDD6` at 0.8px, row separators at `y=172, 216, 260, 304`. Five row centers: `150, 194, 238, 282, 326` (44px pitch). Row label `x=40`, 13.5px/600, baseline `cy+4.8`; week-range label right-aligned at `x=260`, 10.5px/600, `#8F8E88`, baseline `cy+3.7`. Bars: `height=20`, `rx=5`, top `cy−10`; a bar for weeks `a…b` starts at `x0+(a−1)×77.5` with width `(b−a+1)×77.5` — e.g. weeks 2–5 start at `357.5`, width `310`. Ink bars = critical path, `#8F8E88` bars = supporting work. The gate is a diamond of half-diagonal 9.5 centered on the week-7/week-8 boundary `(822.5, 326)` with a thin dashed `#4A4944` line up the boundary; week 8 is deliberately left empty because cutover has not started in the plan.

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 420" width="100%" role="img">
  <title>Cutover starts in week 8 — only after a clean parallel run</title>
  <desc>Payments migration Gantt chart over eight weeks: Contract freeze runs weeks 1–2, Ledger dual-write weeks 2–5, Reconciliation job weeks 3–6 and Parallel run weeks 6–7. A go/no-go gate sits at the end of week 7; cutover begins in week 8.</desc>
  <rect width="960" height="420" rx="24" fill="#F0EFEB"/>
  <g font-family="Inter, system-ui, -apple-system, 'PingFang SC', 'Microsoft YaHei', sans-serif" fill="#1C1C1A">
    <text x="40" y="48" font-size="22" font-weight="700" letter-spacing="-.02em">Cutover starts in week 8 — only after a clean parallel run</text>
    <text x="40" y="70" font-size="12.5" font-weight="400" fill="#8F8E88">Payments migration · bar = active weeks · black = critical path · gray = support · diamond = go/no-go gate</text>

    <text x="40" y="99" font-size="9" font-weight="700" letter-spacing=".12em" fill="#8F8E88">WORKSTREAM</text>
    <g font-size="10.5" font-weight="700" letter-spacing=".06em" fill="#8F8E88" text-anchor="middle">
      <text x="318.75" y="99">W1</text>
      <text x="396.25" y="99">W2</text>
      <text x="473.75" y="99">W3</text>
      <text x="551.25" y="99">W4</text>
      <text x="628.75" y="99">W5</text>
      <text x="706.25" y="99">W6</text>
      <text x="783.75" y="99">W7</text>
      <text x="861.25" y="99">W8</text>
    </g>

    <g stroke="#DEDDD6" stroke-width=".8">
      <line x1="40" y1="112" x2="900" y2="112"/>
      <line x1="40" y1="352" x2="900" y2="352"/>
      <line x1="280" y1="112" x2="280" y2="352"/>
      <line x1="357.5" y1="112" x2="357.5" y2="352"/>
      <line x1="435" y1="112" x2="435" y2="352"/>
      <line x1="512.5" y1="112" x2="512.5" y2="352"/>
      <line x1="590" y1="112" x2="590" y2="352"/>
      <line x1="667.5" y1="112" x2="667.5" y2="352"/>
      <line x1="745" y1="112" x2="745" y2="352"/>
      <line x1="822.5" y1="112" x2="822.5" y2="352"/>
      <line x1="900" y1="112" x2="900" y2="352"/>
      <line x1="40" y1="172" x2="900" y2="172"/>
      <line x1="40" y1="216" x2="900" y2="216"/>
      <line x1="40" y1="260" x2="900" y2="260"/>
      <line x1="40" y1="304" x2="900" y2="304"/>
    </g>
    <line x1="822.5" y1="116" x2="822.5" y2="316" stroke="#4A4944" stroke-width="1" stroke-dasharray="3 4" opacity=".55"/>

    <g font-size="13.5" font-weight="600">
      <text x="40" y="154.8">Contract freeze</text>
      <text x="40" y="198.8">Ledger dual-write</text>
      <text x="40" y="242.8">Reconciliation job</text>
      <text x="40" y="286.8">Parallel run</text>
      <text x="40" y="330.8">Go/no-go gate</text>
    </g>
    <g font-size="10.5" font-weight="600" fill="#8F8E88" text-anchor="end">
      <text x="260" y="153.7">W1–W2</text>
      <text x="260" y="197.7">W2–W5</text>
      <text x="260" y="241.7">W3–W6</text>
      <text x="260" y="285.7">W6–W7</text>
      <text x="260" y="329.7">end W7</text>
    </g>

    <rect x="280" y="140" width="155" height="20" rx="5" fill="#8F8E88"><title>Contract freeze — weeks 1 to 2</title></rect>
    <rect x="357.5" y="184" width="310" height="20" rx="5" fill="#1C1C1A"><title>Ledger dual-write — weeks 2 to 5</title></rect>
    <rect x="435" y="228" width="310" height="20" rx="5" fill="#8F8E88"><title>Reconciliation job — weeks 3 to 6</title></rect>
    <rect x="667.5" y="272" width="155" height="20" rx="5" fill="#1C1C1A"><title>Parallel run — weeks 6 to 7</title></rect>
    <path d="M822.5 316.5 L832 326 L822.5 335.5 L813 326 Z" fill="#1C1C1A"><title>Go/no-go gate — end of week 7</title></path>

    <text x="480" y="396" font-size="8" font-weight="600" letter-spacing=".12em" fill="#C6C5BF" text-anchor="middle">ILLUSTRATIVE PLAN · 8 WEEKS · GATE AT END OF WEEK 7</text>
  </g>
</svg>
```

**Failure modes:** bar starts not aligned to a week boundary; row labels touching a long range label; rounded bars so pill-like they read shorter than their dates; gridlines as dark as bars; a "today" line that is not explained in the subtitle.

## 7. Other structures, same primitives

Reuse the cards' boxes, labels, markers, and tones; don't invent a new decorative vocabulary per diagram type.

- **Class / ER compartments.** One rect per entity: `w = longestMemberEstimate + 32`, `headerH = 30`, `rowH = 20`, `h = 30 + 20 × rows`, `rx = 10`. Name at `x+14`, baseline `y+20` (14px/700); members at `x+14`, baselines `y + 30 + 20i + 14` (11.5px/500). Divider `<line x1="x" y1="y+30" x2="x+w" y2="y+30" stroke="#DEDDD6"/>` after the header (and between sections). Connect facing edge midpoints; cardinalities ("1", "N") sit 8px from the endpoint at 9.5px/700 `#4A4944`, with the relation verb centered on the connector. Two entity columns at `x=56` and `x=592` (`w=296`) leave a 240px channel for the relationship label. Keep the entity that drives the conclusion ink-filled; paper for the rest.
- **Timeline.** Vertical spine at `x=56` from `y=92` to `y=352`; events every 52px starting at `y=104`; dot `r=5` on the spine; date/title 13px/600 at `x=76`, baseline `y+4.5`; detail 10.5px `#8F8E88` at `y+21`. For ≤6 horizontal events: axis at `y=232`, `x(i)=80+i×800/(n−1)`; alternate labels above (`baseline y−22`) and below (`baseline y+34`) with a 14px leader so they cannot collide.
- **Mind map.** Center node is a 200×60 ink pill at `(480,226)`; put branches in two static columns (`x=60…260`, `x=700…900`) on a 48px row pitch; one elbow per branch via `midX = 480 ± 140` in the tree style. Keep ≤3 levels and ≤8 branches. Free radial placement is illustration, not this grammar.
- **Quadrant.** Plot `x=96…912`, `y=96…352`; midlines at `(504,224)` in 1px `#C6C5BF`, no outer frame. Dots `r=4–6`; headline dots ink, background dots `#C6C5BF`. Labels 10.5px/600, 9px right of or 10px above the dot; omit any label that would collide with another label or an axis.
- **Sankey / treemap (area encodes a value).** Sankey: plot height `H=240`; a node band is `h = value / total × H`; stack bands per stage with a 10px gap at `x=120, 480, 840`; a link is a closed cubic band from `(x0,y0)` to `(x1,y1)` with `C x0+dx/2 y0, x0+dx/2 y1, x1 y1`, filled `#DEDDD6` behind 1px paper separators, label only if the band is ≥16px tall. Treemap: plot `880×256`, cell area `= value/sum × plot area`, squarify; print a label only when `w ≥ textWidth + 16` and `h ≥ 24`, otherwise keep the value in `<title>`.

## 8. Final checks before writing the fence

- [ ] One conclusion, stated as the headline; the subtitle gives legend, direction, and scope in one line; the source line is present.
- [ ] Root is `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 W H" width="100%" role="img">` with `<title>` and `<desc>`, and no fixed pixel `width`/`height`.
- [ ] The first painted element is an opaque `#F0EFEB` `<rect>` covering the whole viewBox with `rx="24"`; nothing else is expected to supply the background.
- [ ] The card parses as XML: in jsdom, `new JSDOM().window.DOMParser().parseFromString(source, 'image/svg+xml')` yields zero `parsererror`, root `svg`, and a `viewBox`. Every `&`, `<`, `>` in text is written `&amp;`, `&lt;`, `&gt;`.
- [ ] No `<script>`, `<foreignObject>`, `<iframe>`, event attributes, external `href`/URL/font/image. Markers come from local `<defs>`; `url(#figure-slug-id)` ids are unique across the whole thread.
- [ ] Every node, arrow, bar, and gate has a `<title>` (decorative gridlines and lifelines may stay bare); labels stay inside their container with ≥14px side padding and never touch an outline.
- [ ] No overlaps anywhere: label vs label, label vs line or marker, arrowhead vs text (≥6px). Arrows start and end at edge midpoints and land exactly on the target edge; connectors never pass through unrelated boxes.
- [ ] Text does not overflow a node and is not clipped by the card; smallest text ≥5.5px on a 960-wide card (this file's smallest diagram label is 9px, source 8px). Adjacent labels keep ≥6px clearance.
- [ ] Mono only: `#1C1C1A`, `#4A4944`/`#6A6963`, `#8F8E88`, `#C6C5BF`, `#DEDDD6`, `#F0EFEB`. No color, border, shadow, gradient, glow, filter, or 3D.
- [ ] Under ~120 graphical elements. If it no longer fits, split the conclusion into another card — do not shrink type or squeeze gaps.
- [ ] A flow / state / sequence diagram that misses any mermaid gate (type, ≤8 nodes, ≤10 edges or messages, ≤3 levels, ≤16 full-width-character labels, no subgraphs / groups / swimlanes / long cross-links) is drawn with the SVG recipes above; every other structure type is SVG regardless of size.
