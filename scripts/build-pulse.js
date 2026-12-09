const fs = require('fs');
const path = require('path');
const showdown = require('showdown');

const root = path.resolve(__dirname, '..');
const source = path.join(root, 'pulse');
const output = path.join(root, '_site');
const converter = new showdown.Converter({ tables: true, strikethrough: true });
const escape = (s) => String(s).replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

function displayTitle(title) {
  return escape(title).replace(/\b(January|February|March|April|May|June|July|August|September|October|November|December) (\d{4})\b/g, '$1&nbsp;$2');
}

function page(title, content, description) {
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="description" content="${escape(description)}"><title>${escape(title)} | First Rate Roleplay</title>
<link rel="icon" href="/images/favicon-redm.png"><link rel="stylesheet" href="/hub.css?v=pulse-2"></head>
<body><a class="skip" href="#main">Skip to content</a><header class="hub-header">
<a class="hub-brand" href="/"><img src="/images/First Rate RedM Rounded.png" alt="First Rate Roleplay"></a>
<nav aria-label="Main navigation"><a href="/">Home</a><a href="/lore.html">Northwood</a><a href="/faq.html">FAQ</a><a href="/rules.html">Rules</a><a href="/pulse/" aria-current="page">Pulse</a><a href="/download.html">Launcher</a><a class="nav-cta" href="https://nav.firstrateroleplay.com/discord">Join Discord &#8599;</a></nav></header>
<main id="main">${content}</main><footer class="hub-footer"><div><strong>FIRST RATE ROLEPLAY</strong><p>Western life roleplay in the State of Northwood.</p></div><nav aria-label="Footer navigation"><a href="/">Home</a><a href="/pulse/">Pulse</a><a href="/lore.html">Northwood</a><a href="/faq.html">FAQ</a><a href="/rules.html">Rules</a><a href="/download.html">Launcher</a><a href="https://nav.firstrateroleplay.com/discord">Discord</a></nav><small>&copy; ${new Date().getUTCFullYear()} First Rate Roleplay.</small></footer></body></html>`;
}

fs.rmSync(output, { recursive: true, force: true });
fs.mkdirSync(output, { recursive: true });
for (const entry of fs.readdirSync(root, { withFileTypes: true })) {
  if (entry.isDirectory() && entry.name === 'images') fs.cpSync(path.join(root, entry.name), path.join(output, entry.name), { recursive: true });
  if (entry.isFile() && (/\.(html|css|js|png|jpg|svg|ico)$/i.test(entry.name) || entry.name === 'CNAME')) fs.copyFileSync(path.join(root, entry.name), path.join(output, entry.name));
}
fs.mkdirSync(source, { recursive: true });
const posts = fs.readdirSync(source).filter((name) => /^\d{3}\.md$/.test(name)).map((name) => {
  const raw = fs.readFileSync(path.join(source, name), 'utf8').replace(/^\uFEFF/, '');
  const match = raw.match(/^---\s*\r?\n([\s\S]*?)\r?\n---\s*\r?\n?/);
  if (!match) throw new Error(`${name}: missing front matter`);
  const fields = {};
  for (const line of match[1].split(/\r?\n/)) {
    const field = line.match(/^([a-z]+):\s*(.*?)\s*$/i);
    if (field) fields[field[1]] = field[2].replace(/^(["'])(.*)\1$/, '$2');
  }
  if (!fields.title || !/^\d{4}-\d{2}-\d{2}$/.test(fields.date || '')) throw new Error(`${name}: title and date (YYYY-MM-DD) are required`);
  return { id: name.slice(0, 3), ...fields, body: raw.slice(match[0].length) };
}).filter((post) => post.published === 'true').sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));

const pulseDir = path.join(output, 'pulse');
fs.mkdirSync(pulseDir, { recursive: true });
const items = posts.map((p) => `<article class="pulse-card"><p class="overline red">ISSUE ${escape(p.id)} &nbsp; / &nbsp; <time datetime="${escape(p.date)}">${escape(p.date)}</time></p><h2><a href="/pulse/${escape(p.id)}/">${displayTitle(p.title)}</a></h2>${p.summary ? `<p>${escape(p.summary)}</p>` : ''}<a class="text-link" href="/pulse/${escape(p.id)}/">Read update &#8594;</a></article>`).join('\n');
fs.writeFileSync(path.join(pulseDir, 'index.html'), page('Community Pulse', `<section class="inner-hero"><div class="wrap"><p class="overline">NEWS FROM FIRST RATE ROLEPLAY</p><h1>Community Pulse</h1><p>News, announcements, and updates from across our community.</p></div></section><section class="paper"><div class="wrap pulse-list">${items || '<p>No Community Pulse updates have been published yet. Check back soon.</p>'}</div></section>`, 'News and updates from First Rate Roleplay.'));
for (const post of posts) {
  const target = path.join(pulseDir, post.id);
  fs.mkdirSync(target, { recursive: true });
  const article = converter.makeHtml(post.body);
  fs.writeFileSync(path.join(target, 'index.html'), page(post.title, `<section class="inner-hero pulse-post-hero"><div class="wrap"><p class="overline">COMMUNITY PULSE / ISSUE ${escape(post.id)} / <time datetime="${escape(post.date)}">${escape(post.date)}</time></p><h1>${displayTitle(post.title)}</h1></div></section><section class="paper"><article class="wrap article pulse-article"><a class="text-link" href="/pulse/">&#8592; All updates</a><div class="pulse-body">${article}</div></article></section>`, post.summary || 'A Community Pulse update from First Rate Roleplay.'));
}
console.log(`Built ${posts.length} published Community Pulse post(s).`);
if (process.argv.includes('--publish-source')) {
  fs.copyFileSync(path.join(pulseDir, 'index.html'), path.join(source, 'index.html'));
  for (const post of posts) {
    const target = path.join(source, post.id);
    fs.mkdirSync(target, { recursive: true });
    fs.copyFileSync(path.join(pulseDir, post.id, 'index.html'), path.join(target, 'index.html'));
  }
  console.log('Updated source-folder Pulse pages. Commit pulse/index.html and each published issue folder.');
}
