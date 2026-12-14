/**
 * Host half of dsh-charts.
 *
 * Serves the pinned Mermaid UMD build and the effective client config from
 * this plugin's own dependency tree, so the browser bundle stays tiny and the
 * diagram engine is fetched only when a ```mermaid fence is rendered. The
 * client half registers Markdown fence layers through
 * `conversation.chat.markdown.fence`; no files, PNG conversion, or DOM
 * post-processing are involved.
 *
 * The host also publishes the plugin's own chart-design skill
 * (`skills/dsh-charts/SKILL.md`) into the DSH skill catalog, so the chart
 * technique travels with the plugin instead of depending on an external
 * project or an offline copy of one.
 *
 * @module dsh-charts
 */
import { createRequire } from 'node:module'
import { readFile } from 'node:fs/promises'
import { dirname, extname, join, normalize, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const require = createRequire(import.meta.url)

/** Cordis plugin name. */
export const name = 'dsh-charts'
/** The web server must exist before the asset routes can be registered. */
export const inject = ['webServer']

/** Route prefix serving the Mermaid browser build. */
export const DIST_PREFIX = '/dsh-charts/mermaid'
/** Fixed JSON endpoint with the effective client config. */
export const CONFIG_ROUTE = '/dsh-charts/config.json'
/** The UMD entry inside the mermaid package. */
export const MERMAID_DIST_FILE = 'mermaid/dist/mermaid.min.js'
/** Public file name under {@link DIST_PREFIX}. */
export const MERMAID_BUNDLE = 'mermaid.min.js'

/** Skill name published into the DSH skill catalog. */
export const SKILL_NAME = 'dsh-charts'
/** Directory that carries SKILL.md and its on-demand references. */
export const SKILL_DIR = fileURLToPath(new URL('./skills/dsh-charts', import.meta.url))
/** The skill document itself. */
export const SKILL_FILE = join(SKILL_DIR, 'SKILL.md')

/** Diagram themes mermaid ships; `auto` follows the GUI light/dark mode. */
const THEMES = new Set(['auto', 'default', 'dark', 'neutral', 'forest', 'base'])

/** Defaults mirrored by the client when the config endpoint is unreachable. */
export const DEFAULT_CONFIG = Object.freeze({
  theme: 'auto',
  maxTextSize: 50000,
  maxEdges: 2000,
})

/**
 * Parse the small YAML frontmatter subset a SKILL.md needs: `key: value`
 * scalars plus the folded (`>`) and literal (`|`) block forms. Parsing it here
 * keeps one document authoritative for both the DSH skill catalog and any
 * other host that reads the same directory.
 * @param {string} text
 * @returns {{ attributes: Record<string, string>, body: string }}
 */
export function parseSkillDocument(text) {
  const source = String(text)
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(source)
  if (match === null) return { attributes: {}, body: source }

  const attributes = {}
  const lines = match[1].split(/\r?\n/)
  let index = 0
  while (index < lines.length) {
    const pair = /^([A-Za-z0-9_-]+):\s*(.*)$/.exec(lines[index])
    if (pair === null) {
      index += 1
      continue
    }
    const key = pair[1]
    let value = pair[2].trim()
    index += 1
    if (value === '>' || value === '>-' || value === '|' || value === '|-') {
      const block = []
      while (index < lines.length && (lines[index].trim() === '' || /^\s+\S/.test(lines[index]))) {
        block.push(lines[index].replace(/^ {2}/, ''))
        index += 1
      }
      while (block.length > 0 && block[block.length - 1].trim() === '') block.pop()
      value = value.startsWith('|')
        ? block.join('\n')
        : block.join(' ').replace(/\s+/g, ' ').trim()
    } else if (value.length >= 2 && ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'")))) {
      value = value.slice(1, -1)
    }
    attributes[key] = value
  }
  return { attributes, body: match[2] }
}

/**
 * Load the packaged skill document.
 * @returns {Promise<object>} a SkillDefinition-shaped value
 */
export async function loadSkillDefinition() {
  const text = await readFile(SKILL_FILE, 'utf8')
  const { attributes, body } = parseSkillDocument(text)
  const name = attributes.name ?? SKILL_NAME
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(name)) {
    throw new Error(`dsh-charts: invalid skill name "${name}" in ${SKILL_FILE}`)
  }
  const description = (attributes.description ?? '').trim()
  if (description === '') {
    throw new Error(`dsh-charts: ${SKILL_FILE} needs a description in its frontmatter`)
  }
  const content = body.trim()
  if (content === '') {
    throw new Error(`dsh-charts: ${SKILL_FILE} has an empty body`)
  }
  return {
    name,
    description,
    ...(attributes.whenToUse === undefined || attributes.whenToUse === ''
      ? {}
      : { whenToUse: attributes.whenToUse }),
    invocation: { modelInvocable: true, userInvocable: true },
    source: 'bundled',
    provider: 'dsh-charts',
    resourceBase: { kind: 'directory', path: SKILL_DIR },
    path: SKILL_FILE,
    content: `${content}\n`,
  }
}

/**
 * Build the borrowed skill provider registered on `ctx.skills`. A read failure
 * is reported as an empty catalog rather than breaking every other plugin's
 * skills, and `get` re-reads the document so edits land without a restart.
 * @returns {{ name: string, list: Function, get: Function }}
 */
export function createSkillProvider() {
  return {
    name: 'dsh-charts',
    async list() {
      try {
        const skill = await loadSkillDefinition()
        return [{
          name: skill.name,
          description: skill.description,
          ...(skill.whenToUse === undefined ? {} : { whenToUse: skill.whenToUse }),
          invocation: skill.invocation,
          source: skill.source,
          provider: skill.provider,
          rank: 100,
          locator: { path: SKILL_FILE },
          resourceBase: skill.resourceBase,
          path: skill.path,
        }]
      } catch {
        return []
      }
    },
    async get(candidate) {
      try {
        const skill = await loadSkillDefinition()
        return skill.name === candidate?.name ? skill : undefined
      } catch {
        return undefined
      }
    },
  }
}

/**
 * Validate one patch-row config object at activation, so a typo fails loudly
 * instead of silently rendering wrong diagrams.
 * @param {Record<string, unknown> | undefined} raw
 * @returns {{ theme: string, maxTextSize: number, maxEdges: number }}
 */
export function validateConfig(raw) {
  const input = raw ?? {}
  let theme = DEFAULT_CONFIG.theme
  if (input.theme !== undefined) {
    if (typeof input.theme !== 'string' || !THEMES.has(input.theme)) {
      throw new Error(`dsh-charts: invalid theme "${String(input.theme)}" (expected one of ${[...THEMES].join(', ')})`)
    }
    theme = input.theme
  }
  const maxTextSize = input.maxTextSize === undefined ? DEFAULT_CONFIG.maxTextSize : Number(input.maxTextSize)
  if (!Number.isFinite(maxTextSize) || maxTextSize <= 0) {
    throw new Error(`dsh-charts: invalid maxTextSize "${String(input.maxTextSize)}" (expected a positive number)`)
  }
  const maxEdges = input.maxEdges === undefined ? DEFAULT_CONFIG.maxEdges : Number(input.maxEdges)
  if (!Number.isFinite(maxEdges) || maxEdges <= 0) {
    throw new Error(`dsh-charts: invalid maxEdges "${String(input.maxEdges)}" (expected a positive number)`)
  }
  return { theme, maxTextSize, maxEdges }
}

/** MIME types of the two files the prefix route may serve. */
const MIME = {
  '.js': 'text/javascript; charset=utf-8',
  '.map': 'application/json; charset=utf-8',
}

/**
 * Serve one file below the Mermaid dist root, refusing traversal and any file
 * other than the bundle and its source map.
 * @param {string} distRoot
 * @param {string} pathname decoded path below {@link DIST_PREFIX}
 * @param {import('node:http').ServerResponse} res
 */
export async function serveDistFile(distRoot, pathname, res) {
  const rel = pathname.replace(/^\/+/, '')
  if (rel !== MERMAID_BUNDLE && rel !== `${MERMAID_BUNDLE}.map`) {
    res.writeHead(404)
    res.end()
    return
  }
  const target = resolve(normalize(join(distRoot, rel)))
  if (target !== distRoot && !target.startsWith(distRoot + sep)) {
    res.writeHead(403)
    res.end()
    return
  }
  try {
    const body = await readFile(target)
    res.writeHead(200, {
      'content-type': MIME[extname(target)] ?? 'application/octet-stream',
      'content-length': body.byteLength,
      'cache-control': 'public, max-age=86400',
      'x-content-type-options': 'nosniff',
    })
    res.end(body)
  } catch {
    res.writeHead(404)
    res.end()
  }
}

/** Resolve the Mermaid dist directory from this plugin's own dependencies. */
function resolveMermaidDist() {
  return dirname(require.resolve(MERMAID_DIST_FILE))
}

/**
 * Register the config endpoint and the Mermaid asset route.
 * @param {object} ctx Cordis context carrying `webServer` and `effect`.
 * @param {Record<string, unknown> | undefined} rawConfig patch-row config.
 */
export function apply(ctx, rawConfig) {
  const config = validateConfig(rawConfig)
  const distRoot = resolveMermaidDist()
  ctx.effect(() => ctx.webServer.register({
    kind: 'exact',
    path: CONFIG_ROUTE,
    handler: (_req, res) => {
      res.writeHead(200, {
        'content-type': 'application/json; charset=utf-8',
        'cache-control': 'no-store',
        'x-content-type-options': 'nosniff',
      })
      res.end(JSON.stringify(config))
    },
  }), 'dsh-charts: config route')
  ctx.effect(() => ctx.webServer.register({
    kind: 'prefix',
    path: DIST_PREFIX,
    handler: (req, res) => {
      let pathname
      try {
        pathname = decodeURIComponent(new URL(req.url ?? '/', 'http://localhost').pathname)
      } catch {
        res.writeHead(400)
        res.end()
        return
      }
      const rel = pathname.startsWith(DIST_PREFIX) ? pathname.slice(DIST_PREFIX.length) : pathname
      return serveDistFile(distRoot, rel, res)
    },
  }), 'dsh-charts: mermaid asset route')
  // Publish the chart-design skill through the layered skill registry. The
  // service is optional: a composition without skills still renders fences.
  const skills = ctx.get('skills')
  if (skills !== undefined) {
    try {
      ctx.effect(() => skills.registerProvider(() => createSkillProvider()), 'dsh-charts: skill provider')
    } catch (error) {
      console.warn('[dsh-charts] cannot register the chart skill:', error instanceof Error ? error.message : error)
    }
  }
  // Ask every agent to answer diagram requests with a renderable fence instead
  // of writing an image file or converting one to PNG. Optional service: the
  // plugin still works when a deployment composes no system prompt.
  const systemPrompt = ctx.get('systemPrompt')
  if (systemPrompt !== undefined) {
    const guidance = [
      'When the user asks for a diagram, chart, flow chart, sequence diagram, mind map, timeline, or any visual explanation, write it as a fenced code block in your reply:',
      '- Default to a `svg` fence containing a complete hand-written <svg>. Use SVG for every statistical/data chart. Use SVG for structure diagrams too, except small simple ones that meet the mermaid exception below.',
      '- A `mermaid` fence is allowed ONLY for a small, simple flow chart, state diagram, or sequence diagram with at most 8 nodes, at most 10 edges/messages, depth at most 3, labels no longer than 16 full-width-character equivalents, and no subgraphs, swimlanes, groups, or long cross-links.',
      '- Everything else uses SVG: class, ER, gantt, timeline, mind map, architecture, quadrant, sankey, treemap, and hierarchy diagrams always use SVG, as does any diagram that exceeds a limit or that you are unsure about. Do not choose mermaid by default; its layout degrades badly with many nodes in this environment.',
      ...(skills === undefined
        ? []
        : ['- Before drawing any chart or diagram, load the `dsh-charts` skill first and follow its selection, layout, and self-check rules.']),
      'The Web conversation renders these fences inline as diagrams. Do not create image files, do not convert diagrams to PNG, and do not present a file unless the user explicitly asks for a downloadable file.',
    ].join('\n')
    ctx.effect(() => systemPrompt.section({
      name: 'dsh-charts',
      order: 850,
      text: guidance,
      interpolate: false,
    }), 'dsh-charts: system prompt guidance')
  }
}
