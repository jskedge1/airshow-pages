// Command Center live sync.
// Rebuilds the website part of the Command Center (pages, links, 2027 dates,
// recent changes, latest videos) and saves it to the private Wix collection
// "CommandCenterLive". The Command Center app reads that collection through
// the Wix connector, so it shows the site as it is now.
//
//   node tools/command-center/sync.mjs            build and upload (needs WIX_API_KEY)
//   node tools/command-center/sync.mjs --dry-run  build only, print sizes
//
// Runs from .github/workflows/command-center-sync.yml after every change to main.
import {promises as fs} from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {execFileSync} from 'node:child_process';
import {gzipSync} from 'node:zlib';
import {fileURLToPath} from 'node:url';
import {buildGraph} from './build.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SITE = path.resolve(HERE, '..', '..');
const SITE_ID = '073f6961-6a1c-4313-a30e-a850cc8c3512';
const COLLECTION = 'CommandCenterLive';
const API = 'https://www.wixapis.com/wix-data/v2';
const DRY = process.argv.includes('--dry-run');
const FORCE = process.argv.includes('--force');

const NAMES = {duxford:'Duxford Flying Day', duxford2:'Duxford Summer Air Show', shuttleworth:'Shuttleworth Season Premiere',
  midlands:'Midlands Air Festival', cosford:'The RAF Air Show', headcorn:'Headcorn Airshow', riat:'Royal International Air Tattoo',
  eastbourne:'Eastbourne Airshow', clacton:'Clacton Air Show', gransden:'Little Gransden Air and Car Show',
  ayr:'International Ayr Show', wales:'Wales National Airshow'};
const SKIP = /^(YouTube|Merge|Page editors|Hub:|Dark Cam|Add a teleprompter|Command Center)/i;
const SOURCES = [
  ['shows','Show pages','shows','#EF4444',45], ['getting-there','Getting there','getting-there','#38BDF8',60],
  ['planning','Planning guides','planning-guides','#34D399',90], ['camping','Camping','camping','#84CC16',90],
  ['photography','Photography','photography','#FB923C',120], ['community','Community','community','#22D3EE',90],
  ['traders','Traders & adverts','traders-and-adverts','#FACC15',90],
];

const git = (...a) => execFileSync('git', ['-C', SITE, ...a], {encoding: 'utf8'}).trim();

function hudBits(home, log, videos) {
  const m = home.match(/var DATES=\{([\s\S]*?)\};/);
  const dates = [...(m ? m[1] : '').matchAll(/(\w+):\['(\d{4}-\d\d-\d\d)','(\w)'(?:,'([^']*)')?\]/g)]
    .map(([, key, date, st, note]) => ({key, name: NAMES[key] || key[0].toUpperCase() + key.slice(1), date, confirmed: st === 'c', note: note || ''}))
    .sort((a, b) => a.date.localeCompare(b.date));
  const changes = [];
  for (const line of log.split('\n')) {
    const [date, ...rest] = line.split('\t');
    const text = rest.join('\t').replace(/\s*\(#\d+\)$/, '');
    if (text && !SKIP.test(text) && changes.length < 14) changes.push({date, text: text.slice(0, 160)});
  }
  const youtube = [...(videos.videos || [])].sort((a, b) => String(b.published || '').localeCompare(String(a.published || '')))
    .slice(0, 4).map((x) => ({title: String(x.title || '').trim(), published: x.published || '', url: 'https://www.youtube.com/watch?v=' + (x.id || '')}));
  return {dates, changes, youtube};
}

async function wix(method, url, body) {
  const res = await fetch(url, {method, headers: {'Content-Type': 'application/json', Authorization: process.env.WIX_API_KEY, 'wix-site-id': SITE_ID},
    body: body ? JSON.stringify(body) : undefined});
  const text = await res.text();
  if (!res.ok && res.status !== 404) throw new Error(`Wix ${method} ${url} -> ${res.status}: ${text.slice(0, 400)}`);
  return res.status === 404 ? null : JSON.parse(text || '{}');
}

const pack = (obj) => gzipSync(Buffer.from(JSON.stringify(obj))).toString('base64');

async function main() {
  const sha = git('rev-parse', 'HEAD');
  if (!DRY && !process.env.WIX_API_KEY) { console.log('WIX_API_KEY is not set, so nothing was sent. Add it under Settings > Secrets and variables > Actions.'); return; }
  if (!DRY && !FORCE) {
    const cur = await wix('GET', `${API}/items/live?dataCollectionId=${COLLECTION}&consistentRead=true`);
    if (cur?.dataItem?.data?.sha === sha) { console.log(`Command Center already has ${sha.slice(0, 7)}.`); return; }
  }

  // 1. Export every live page as a note (same script the AIOS uses), into a temp folder laid out like the AIOS.
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'cc-'));
  const out = path.join(root, 'knowledge', 'website');
  execFileSync('python3', [path.join(HERE, 'export_site.py'), '--site', SITE, '--out', out], {stdio: 'inherit'});

  // 2. Build the graph for the website categories. Note ids match the AIOS build, so private notes keep their links.
  const config = {name: 'Airshow Website Command Center', root, maxNodes: 3000, sources: [
    ...SOURCES.map(([id, label, dir, color, staleDays]) => ({id, label, paths: [`knowledge/website/${dir}`], color, staleDays, type: 'markdown', short: label, blurb: `Saved knowledge from ${label}.`})),
    {id: 'operations', label: 'Site handbook & tools', paths: ['knowledge/website/handbook', 'knowledge/website/site-tools'], color: '#94A3B8', staleDays: null, type: 'markdown', short: 'Site handbook & tools', blurb: 'Saved knowledge from Site handbook & tools.'},
  ]};
  const cfgFile = path.join(root, 'brain.config.json');
  await fs.writeFile(cfgFile, JSON.stringify(config));
  const {graph, records} = await buildGraph(cfgFile);
  const notes = {};
  for (const [id, r] of records) if (r.node.kind !== 'index') notes[id] = {id, markdown: await fs.readFile(r.file, 'utf8'), path: r.node.path};

  // 3. Live HUD bits: 2027 dates, recent changes, latest videos.
  let videos = {};
  try { videos = JSON.parse(await fs.readFile(path.join(SITE, 'youtube', 'videos.json'), 'utf8')); } catch {}
  const hud = hudBits(await fs.readFile(path.join(SITE, 'home.html'), 'utf8'), git('log', '-60', '--format=%cs\t%s'), videos);

  const generatedAt = new Date().toISOString();
  const live = {title: 'Live graph', sha, generatedAt, payload: pack({sha, generatedAt, graph: {nodes: graph.nodes, links: graph.links}, hud})};
  const notesItem = {title: 'Page notes', sha, generatedAt, payload: pack(notes)};
  console.log(`${graph.nodes.length} pages, ${graph.links.length} links, ${hud.dates.length} dates, ${hud.changes.length} changes. ` +
    `Sizes: live ${Math.round(live.payload.length / 1024)} KB, notes ${Math.round(notesItem.payload.length / 1024)} KB.`);
  for (const it of [live, notesItem]) if (it.payload.length > 480 * 1024) throw new Error(`${it.title} is over the Wix 500 KB item limit.`);
  await fs.rm(root, {recursive: true, force: true});
  if (DRY) { if (process.env.CC_OUT) await fs.writeFile(process.env.CC_OUT, JSON.stringify({live, notes: notesItem})); return; }

  // Notes first, then the live item: the app reloads notes when it sees a new sha on the live item.
  await wix('POST', `${API}/bulk/items/save`, {dataCollectionId: COLLECTION, dataItems: [{id: 'notes', data: notesItem}, {id: 'live', data: live}]});
  console.log(`Command Center updated to ${sha.slice(0, 7)}.`);
}

main().catch((e) => { console.error(e.message); process.exit(1); });
