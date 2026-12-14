import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { JSDOM } from 'jsdom'
import {
  apply,
  validateConfig,
  parseSkillDocument,
  loadSkillDefinition,
  createSkillProvider,
  SKILL_DIR,
  SKILL_FILE,
  DIST_PREFIX,
  CONFIG_ROUTE,
  MERMAID_BUNDLE,
} from '../index.js'

function setup(rawConfig) {
  const routes = []
  const ctx = {
    effect(callback) { callback(); return () => {} },
    get() { return undefined },
    webServer: { register(route) { routes.push(route); return () => {} } },
  }
  apply(ctx, rawConfig)
  return routes
}

function mockResponse() {
  return {
    statusCode: 0,
    headers: undefined,
    body: undefined,
    writeHead(code, headers) { this.statusCode = code; this.headers = headers },
    end(body) { this.body = body },
  }
}

test('validateConfig applies defaults and rejects bad values', () => {
  assert.deepEqual(validateConfig(undefined), { theme: 'auto', maxTextSize: 50000, maxEdges: 2000 })
  assert.deepEqual(validateConfig({ theme: 'forest', maxTextSize: 1000, maxEdges: 10 }), { theme: 'forest', maxTextSize: 1000, maxEdges: 10 })
  assert.throws(() => validateConfig({ theme: 'neon' }), /invalid theme/)
  assert.throws(() => validateConfig({ maxTextSize: 0 }), /invalid maxTextSize/)
  assert.throws(() => validateConfig({ maxEdges: -2 }), /invalid maxEdges/)
})

test('registers the config and mermaid asset routes', () => {
  const routes = setup({ theme: 'dark' })
  assert.deepEqual(routes.map((route) => route.kind + ' ' + route.path), ['exact ' + CONFIG_ROUTE, 'prefix ' + DIST_PREFIX])
})

test('serves the config endpoint', () => {
  const routes = setup({ theme: 'dark' })
  const response = mockResponse()
  routes[0].handler({ url: CONFIG_ROUTE }, response)
  assert.equal(response.statusCode, 200)
  assert.deepEqual(JSON.parse(response.body), { theme: 'dark', maxTextSize: 50000, maxEdges: 2000 })
  assert.match(response.headers['content-type'], /application\/json/)
})

test('serves the mermaid bundle and refuses other files', async () => {
  const routes = setup(undefined)
  const prefix = routes[1]
  const bundle = mockResponse()
  await prefix.handler({ url: DIST_PREFIX + '/' + MERMAID_BUNDLE }, bundle)
  assert.equal(bundle.statusCode, 200)
  assert.match(bundle.headers['content-type'], /text\/javascript/)
  assert.ok(bundle.body.byteLength > 1000000)

  const missing = mockResponse()
  await prefix.handler({ url: DIST_PREFIX + '/package.json' }, missing)
  assert.equal(missing.statusCode, 404)

  const traversal = mockResponse()
  await prefix.handler({ url: DIST_PREFIX + '/..%2F..%2Fpackage.json' }, traversal)
  assert.equal(traversal.statusCode, 404)
})

test('contributes system prompt guidance when the service exists', () => {
  const sections = []
  const ctx = {
    effect(callback) { callback(); return () => {} },
    get(name) {
      if (name !== 'systemPrompt') return undefined
      return { section(options) { sections.push(options); return () => {} } }
    },
    webServer: { register() { return () => {} } },
  }
  apply(ctx, undefined)
  assert.equal(sections.length, 1)
  assert.equal(sections[0].name, 'dsh-charts')
  assert.match(sections[0].text, /Default to a `svg` fence/)
  assert.match(sections[0].text, /at most 8 nodes/)
  assert.match(sections[0].text, /at most 10 edges\/messages/)
  assert.match(sections[0].text, /Do not choose mermaid by default/)
  assert.doesNotMatch(sections[0].text, /mermaid fences for flowcharts/)
  assert.match(sections[0].text, /Do not create image files/)
})

test('parses the folded frontmatter of a SKILL.md', () => {
  const parsed = parseSkillDocument('---\nname: demo\ndescription: >-\n  one line\n  and another\n---\n\n# Body\n')
  assert.equal(parsed.attributes.name, 'demo')
  assert.equal(parsed.attributes.description, 'one line and another')
  assert.equal(parsed.body.trim(), '# Body')
})

test('packages the chart skill with a readable definition', async () => {
  const skill = await loadSkillDefinition()
  assert.equal(skill.name, 'dsh-charts')
  assert.match(skill.description, /chart/i)
  assert.match(skill.content, /## 1\. 输出契约/)
  assert.deepEqual(skill.invocation, { modelInvocable: true, userInvocable: true })
  assert.equal(skill.resourceBase.kind, 'directory')
  assert.equal(skill.resourceBase.path, SKILL_DIR)
  assert.equal(skill.path, SKILL_FILE)
  const manifest = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'))
  assert.ok(manifest.files.includes('skills'))
})

test('publishes the chart skill through the skills service', async () => {
  const factories = []
  const ctx = {
    effect(callback) { callback(); return () => {} },
    get(name) {
      if (name !== 'skills') return undefined
      return { registerProvider(create) { factories.push(create); return () => {} } }
    },
    webServer: { register() { return () => {} } },
  }
  apply(ctx, undefined)
  assert.equal(factories.length, 1)

  const provider = factories[0]({ signal: new AbortController().signal, invalidate() {} })
  assert.equal(provider.name, 'dsh-charts')
  const candidates = await provider.list({})
  assert.equal(candidates.length, 1)
  assert.equal(candidates[0].name, 'dsh-charts')
  assert.equal(candidates[0].invocation.modelInvocable, true)
  assert.equal(candidates[0].provider, 'dsh-charts')

  const skill = await provider.get(candidates[0], {})
  assert.match(skill.content, /## 8\. 交付前自检/)
  assert.equal(await provider.get({ name: 'someone-else' }, {}), undefined)
})

test('skill defaults to SVG and caps mermaid at small, simple diagrams', async () => {
  const skill = await loadSkillDefinition()
  assert.match(skill.description, /Default to SVG/i)
  assert.match(skill.description, /flowchart/i)
  assert.match(skill.content, /默认 SVG/)
  assert.match(skill.content, /只能是流程图、状态图或时序图/)
  assert.match(skill.content, /≤ 8 个/)
  assert.match(skill.content, /≤ 10 条/)
  assert.match(skill.content, /≤ 3 层/)
  assert.match(skill.content, /≤ 16 个全角字符/)
  assert.match(skill.content, /类图、ER 图、甘特图、时间线、思维导图、架构图、象限图、桑基图、树图、层级图。节点再少也用 SVG/)
})

test('system prompt points every chart or diagram at the packaged skill', () => {
  const sections = []
  const services = {
    systemPrompt: { section(options) { sections.push(options); return () => {} } },
    skills: { registerProvider() { return () => {} } },
  }
  const ctx = {
    effect(callback) { callback(); return () => {} },
    get(name) { return services[name] },
    webServer: { register() { return () => {} } },
  }
  apply(ctx, undefined)
  assert.equal(sections.length, 1)
  assert.match(sections[0].text, /Before drawing any chart or diagram, load the `dsh-charts` skill/)
})

test('all complete SVG fences in the skill render as valid XML', async () => {
  const { window } = new JSDOM()
  const parser = new window.DOMParser()
  const files = [
    SKILL_FILE,
    join(SKILL_DIR, 'references/chart-grammar.md'),
    join(SKILL_DIR, 'references/structure-grammar.md'),
  ]
  let complete = 0
  for (const file of files) {
    const text = await readFile(file, 'utf8')
    const fences = text.matchAll(/```svg\r?\n([\s\S]*?)```/g)
    for (const [, body] of fences) {
      const source = body.trim()
      if (!source.startsWith('<svg')) continue
      complete += 1
      const doc = parser.parseFromString(source, 'image/svg+xml')
      assert.equal(doc.getElementsByTagName('parsererror').length, 0, `${file}: ${source.slice(0, 80)}`)
      assert.equal(doc.documentElement.localName, 'svg', file)
      assert.ok(doc.documentElement.getAttribute('viewBox'), `${file} needs a viewBox`)
    }
  }
  assert.ok(complete >= 2, `expected at least 2 complete SVG examples, found ${complete}`)
})
