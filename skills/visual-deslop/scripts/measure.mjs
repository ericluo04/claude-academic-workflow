#!/usr/bin/env node
//
// Count the visual habits that visual-deslop checks, on a rendered page or a
// reveal.js deck. Prints counts and examples. It gives no verdict.
//
//   node measure.mjs PAGE [--width=1280] [--height=800] [--dark] [--json]
//   node measure.mjs PAGE --shots=DIR     light, dark, and phone screenshots (pages
//                                         only); --width sets light and dark, phone is 390
//   node measure.mjs PAGE --text=FILE     the page's text, to diff before and after
//
// Theme: the system color preference is always set. For a site that keeps its
// theme elsewhere, add one of these to any run. The values default to light,dark.
//   --theme-key=NAME[=LIGHT,DARK]    localStorage key, set before the page loads
//   --theme-attr=NAME[=LIGHT,DARK]   attribute on <html>, set after it loads
//
// PAGE is a URL or a local HTML file. Each option set is one run: --shots and
// --text do not print the counts. Needs node 22 or later and Chrome (or
// CHROME_BIN). It starts a private headless Chrome and closes it.
//
// Known limits: values are what the browser computed at one width, so a
// clamp() size changes with --width. It reads what is on screen after load
// (it opens <details>, but not tabs or menus). It does not see a stripe drawn
// with a pseudo-element, or anything inside an image or a canvas.

import { spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { resolve, join } from "node:path";
import { tmpdir } from "node:os";
import { pathToFileURL } from "node:url";

const args = process.argv.slice(2);
const target = args.find((a) => !a.startsWith("--"));
const opt = (k, d) => args.find((a) => a.startsWith(`--${k}=`))?.slice(k.length + 3) ?? d;
const has = (k) => args.includes(`--${k}`);
const known = /^--(width|height|shots|text)=.+$|^--theme-(key|attr)=[^=]+(=[^,]*,[^,]*)?$|^--(dark|json)$/;
const bad = args.filter((a) => a.startsWith("--") && !known.test(a));
if (!target || bad.length) {
  if (bad.length) console.error(`unknown option: ${bad.join(" ")}`);
  console.error("usage: measure.mjs PAGE [--width=N] [--height=N] [--dark] [--theme-key=NAME[=LIGHT,DARK]] [--theme-attr=NAME[=LIGHT,DARK]] [--json | --shots=DIR | --text=FILE]");
  process.exit(2);
}
const isURL = /^(https?|file):/.test(target);
if (!isURL && !existsSync(target)) { console.error(`no such file: ${target}`); process.exit(2); }
const url = isURL ? target : pathToFileURL(resolve(target)).href;
const W = +opt("width", 1280), H = +opt("height", 800);

const chrome = process.env.CHROME_BIN || [
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/Applications/Chromium.app/Contents/MacOS/Chromium",
  "/usr/bin/google-chrome", "/usr/bin/chromium",
].find(existsSync);
if (!chrome) { console.error("no Chrome found; set CHROME_BIN"); process.exit(2); }

const profile = mkdtempSync(join(tmpdir(), "visual-deslop-"));
const proc = spawn(chrome, ["--headless=new", "--remote-debugging-port=0", "--no-first-run",
  "--no-default-browser-check", "--disable-gpu", "--hide-scrollbars",
  "--allow-file-access-from-files", `--user-data-dir=${profile}`, "about:blank"],
  { stdio: ["ignore", "ignore", "pipe"] });

let ws;
async function finish(code) {
  try { ws?.close(); } catch {}
  const gone = new Promise((r) => (proc.exitCode !== null ? r() : proc.once("exit", r)));
  proc.kill();
  await Promise.race([gone, new Promise((r) => setTimeout(r, 3000))]);
  try { rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); } catch {}
  process.exit(code);
}

try { await main(); await finish(0); }
catch (e) { console.error(`measure failed: ${e.message}`); await finish(1); }

async function main() {
  const port = await new Promise((ok, no) => {
    let buf = "";
    const t = setTimeout(() => no(new Error("Chrome never opened its debug port")), 20000);
    proc.stderr.on("data", (c) => {
      buf += c;
      const m = buf.match(/ws:\/\/[^:]+:(\d+)/);
      if (m) { clearTimeout(t); ok(m[1]); }
    });
  });
  const tabs = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
  ws = new WebSocket(tabs.find((t) => t.type === "page").webSocketDebuggerUrl);
  await new Promise((r) => (ws.onopen = r));
  let id = 0;
  const waiting = new Map(), onEvent = new Map();
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.id) { waiting.get(m.id)?.(m); waiting.delete(m.id); } else onEvent.get(m.method)?.();
  };
  const send = (method, params = {}) => new Promise((ok, no) => {
    waiting.set(++id, (m) => (m.error ? no(new Error(`${method}: ${m.error.message}`)) : ok(m.result)));
    ws.send(JSON.stringify({ id, method, params }));
  });
  const run = async (expression) => {
    const r = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
    return r.result.value;
  };
  const theme = (kind, dark) => {
    const v = opt(`theme-${kind}`);
    if (!v) return null;
    const [name, values = "light,dark"] = v.split("=");
    return [name, values.split(",")[dark ? 1 : 0]].map((x) => JSON.stringify(x)).join(", ");
  };
  let isDark = false, keyScript;
  const view = async (width, height, mobile, dark) => {
    isDark = dark;
    if (keyScript) await send("Page.removeScriptToEvaluateOnNewDocument", { identifier: keyScript });
    const key = theme("key", dark);
    if (key) keyScript = (await send("Page.addScriptToEvaluateOnNewDocument",
      { source: `try { localStorage.setItem(${key}); } catch {}` })).identifier;
    return Promise.all([
    send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile }),
    send("Emulation.setEmulatedMedia", { features: [
      { name: "prefers-color-scheme", value: dark ? "dark" : "light" },
      { name: "prefers-reduced-motion", value: "reduce" }] }),
    ]);
  };
  const load = async () => {
    const loaded = new Promise((r) => onEvent.set("Page.loadEventFired", r));
    const nav = await send("Page.navigate", { url });
    if (nav.errorText) throw new Error(`${nav.errorText} at ${url}`);
    await Promise.race([loaded, new Promise((r) => setTimeout(r, 20000))]);
    const attr = theme("attr", isDark);
    if (attr) await run(`document.documentElement.setAttribute(${attr})`);
    // Reveal, the math engine, and the fonts settle before anything is read.
    return run(`(async () => {
      const nap = ms => new Promise(r => setTimeout(r, ms));
      const deck = !!document.querySelector('.reveal .slides section');
      for (let i = 0; deck && i < 80 && !window.Reveal?.isReady?.(); i++) await nap(100);
      if (deck && !window.Reveal?.isReady?.()) throw new Error('the deck never became ready');
      const M = window.MathJax;
      if (M?.Hub?.Queue) await Promise.race([new Promise(r => M.Hub.Queue(r)), nap(15000)]);
      else if (M?.startup?.promise) await Promise.race([M.startup.promise, nap(15000)]);
      // Scroll once through a page, so content that loads or appears on scroll is there.
      if (!deck) { for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight) { scrollTo(0, y); await nap(20); } scrollTo(0, 0); }
      await document.fonts.ready; await nap(400);
      return deck;
    })()`);
  };
  await send("Page.enable");
  await send("Runtime.enable");

  const textFile = opt("text"), shotDir = opt("shots");
  if (textFile) {
    await view(W, H, false, has("dark"));
    await load();
    const t = await run(`(${pageText})()`);
    writeFileSync(textFile, t);
    console.log(`text: ${t.split("\n").length - 1} lines -> ${textFile}`);
    return;
  }
  if (shotDir) {
    mkdirSync(shotDir, { recursive: true });
    const shots = { light: [], dark: [], phone: [] };
    for (const [name, w, h, mobile, dark] of [
      ["light", W, H, false, false], ["dark", W, H, false, true], ["phone", 390, 844, true, false]]) {
      await view(w, h, mobile, dark);
      if (await load()) throw new Error("this is a reveal.js deck; use slide-review's capture.mjs for screenshots");
      const full = await run("Math.max(document.documentElement.scrollHeight, document.body.scrollHeight)");
      const step = 1600, n = Math.ceil(full / step);
      for (let i = 0; i < n; i++) {
        const r = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: true,
          clip: { x: 0, y: i * step, width: w, height: Math.min(step, full - i * step), scale: 1 } });
        shots[name].push(r.data);
        writeFileSync(join(shotDir, `${name}-${String(i + 1).padStart(2, "0")}.png`), Buffer.from(r.data, "base64"));
      }
      console.log(`${name}: ${n} images, ${w}px wide, page ${full}px tall -> ${resolve(shotDir)}/${name}-NN.png`);
      const heads = await run(`[...document.querySelectorAll("h1,h2")].filter(e => e.checkVisibility()).map(e => [Math.floor((e.getBoundingClientRect().top + scrollY) / ${step}) + 1, e.textContent.replace(/\\s+/g, " ").trim().slice(0, 40)])`);
      if (name !== "dark") console.log(heads.map(([i, t]) => `  ${name}-${String(i).padStart(2, "0")}  ${t}`).join("\n"));
    }
    const same = shots.light.filter((d, i) => d === shots.dark[i]).length;
    if (same * 2 >= shots.light.length) console.log(`WARNING: ${same} of ${shots.light.length} light and dark images are identical. The page has no dark mode, or it keeps its theme itself: try --theme-key or --theme-attr.`);
    return;
  }

  await view(W, H, false, has("dark"));
  await load();
  const m = await run(`(${measure})()`);
  if (has("json")) { console.log(JSON.stringify(m, null, 2)); return; }
  report(m);
}

// ---- runs in the page: the text, one line per block, then labels and links
function pageText() {
  const out = [], INLINE = /^(A|ABBR|B|BDI|CITE|CODE|EM|I|KBD|LABEL|MARK|Q|S|SAMP|SMALL|SPAN|STRONG|SUB|SUP|TIME|U|VAR|WBR|TSPAN)$/i;
  let line = "";
  const flush = () => { const t = line.replace(/\s+/g, " ").trim(); if (t) out.push(t); line = ""; };
  const walk = (n) => {
    if (n.nodeType === 3) { line += n.textContent; return; }
    if (n.nodeType !== 1 || /^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE)$/i.test(n.tagName)) return;
    const block = !INLINE.test(n.tagName);
    if (block) flush();
    n.childNodes.forEach(walk);
    if (block) flush();
  };
  walk(document.body); flush();
  for (const a of ["alt", "aria-label", "title", "placeholder", "href"])
    document.body.querySelectorAll(`[${a}]`).forEach((e) => out.push(`[${a}] ${e.getAttribute(a)}`));
  return out.join("\n") + "\n";
}

// ---- runs in the page: every count
function measure() {
  const deck = !!document.querySelector(".reveal .slides section");
  let roots = [document.body];
  if (deck) {
    // Scale 1 makes every rect a deck pixel. Fragments off shows the full slide,
    // and transitions off stops a fragment from still being at opacity 0 when read.
    document.head.insertAdjacentHTML("beforeend", "<style>*,*::before,*::after{transition:none!important;animation:none!important}</style>");
    Reveal.configure({ fragments: false, transition: "none", autoAnimate: false, minScale: 1, maxScale: 1 });
    Reveal.layout();
    roots = [...document.querySelectorAll(".reveal .slides > section")].flatMap((s) => {
      const k = [...s.querySelectorAll(":scope > section")]; return k.length ? k : [s]; })
      .filter((s) => s.dataset.visibility !== "hidden");
  }
  document.querySelectorAll("details").forEach((d) => (d.open = true));

  const SKIP = ".MathJax,.MathJax_Display,.MathJax_Preview,.katex,mjx-container,script,style,noscript,.slide-number,.progress,.controls,aside.notes";
  // Something the reader clicks should look like a button, so it is counted apart from passive boxes.
  const CONTROL = "a,button,input,select,textarea,summary,[role=button],[role=tab]";
  const px = (v) => Math.round(parseFloat(v) * 10) / 10 || 0;
  const rgba = (c) => { const m = (c || "").match(/[\d.]+/g); return m ? [+m[0], +m[1], +m[2], m.length > 3 ? +m[3] : 1] : [0, 0, 0, 0]; };
  const seen = (c) => rgba(c)[3] > 0.04;
  const hue = (c) => { const [r, g, b, a] = rgba(c), hi = Math.max(r, g, b), lo = Math.min(r, g, b);
    if (a <= 0.04 || hi - lo < 40) return null;
    const d = hi - lo, h = hi === r ? ((g - b) / d) % 6 : hi === g ? (b - r) / d + 2 : (r - g) / d + 4;
    return ["red", "orange", "yellow", "green", "green", "teal", "cyan", "blue", "blue", "purple", "magenta", "pink"][Math.round(((h * 60 + 360) % 360) / 30) % 12]; };
  const name = (e) => e.tagName.toLowerCase() + (e.getAttribute("class") ? "." + e.getAttribute("class").trim().split(/\s+/)[0] : "");
  const words = (e) => e.textContent.replace(/\s+/g, " ").trim();
  const ownText = (e) => [...e.childNodes].some((n) => n.nodeType === 3 && /\S/.test(n.textContent));
  // One-line items that their container centers, such as a menu. Their left edges mean nothing.
  const centered = (e, r) => {
    for (let c = e, p = e.parentElement, i = 0; p && i < 3 && c.getBoundingClientRect().height < 60; c = p, p = p.parentElement, i++) {
      const s = getComputedStyle(p), col = s.flexDirection.startsWith("column");
      if (/flex/.test(s.display) && /center|space-(around|evenly)/.test(col ? s.alignItems : s.justifyContent)) return true;
      if (/grid/.test(s.display) && /center/.test(s.justifyItems + s.justifyContent)) return true;
      if (/^inline-/.test(getComputedStyle(c).display) && s.textAlign === "center") return true;
    }
    return false;
  };
  const tally = () => new Map();
  const add = (m, k, ex) => { const v = m.get(k) || { n: 0, eg: [] }; v.n++; if (v.eg.length < 3 && !v.eg.includes(ex)) v.eg.push(ex); m.set(k, v); };
  const dump = (m, byNumber) => [...m].map(([value, v]) => ({ value, ...v }))
    .sort((a, b) => (byNumber ? parseFloat(a.value) - parseFloat(b.value) : b.n - a.n));

  const sizes = tally(), svgSizes = tally(), fonts = tally(), radii = tally(), gaps = tally(), hues = tally(), textColors = tally();
  const lists = { stripes: [], gradients: [], gradientText: [], shadows: [], caps: [], kickers: [], mono: [], pills: [],
    separators: [], zeroNumbers: [], nested: [], equalRows: [], nearEdges: [], touching: [] };
  const slides = []; let boxCount = 0, controlCount = 0, edgeCount = 0;

  roots.forEach((root, ri) => {
    const saved = [];
    if (deck) for (const s of [root.parentElement.closest("section"), root].filter(Boolean)) {
      saved.push([s, s.style.cssText]);
      s.hidden = false;
      s.style.cssText += ";display:block!important;visibility:visible!important;opacity:1!important;transform:none!important";
    }
    const where = (e) => (deck ? `s${ri + 1} ` : "") + name(e);
    const X0 = root.getBoundingClientRect().left;
    const els = [...root.querySelectorAll("*")].filter((e) => {
      if (e.closest(SKIP)) return false;
      const r = e.getBoundingClientRect();
      return r.width > 1 && r.height > 1 && e.checkVisibility({ opacityProperty: true, visibilityProperty: true });
    });
    const css = new Map(els.map((e) => [e, getComputedStyle(e)]));
    const ground = (e) => { for (let n = e.parentElement; n; n = n.parentElement) { const c = getComputedStyle(n).backgroundColor; if (seen(c)) return c; } return "rgb(255, 255, 255)"; };
    const boxes = new Set(), controls = new Set(), blocks = [], here = new Set(), edges = tally();

    for (const e of els) {
      const c = css.get(e), svg = e instanceof SVGElement, r = e.getBoundingClientRect();
      if (svg) {
        if (e.tagName === "text" && /\S/.test(e.textContent)) add(svgSizes, px(parseFloat(c.fontSize) * (e.getScreenCTM()?.a || 1)), where(e));
        continue;
      }
      const inCode = e.closest("pre,code,kbd,samp");
      if (ownText(e)) {
        const fs = px(c.fontSize), t = words(e);
        add(sizes, fs, where(e)); here.add(fs);
        const fam = c.fontFamily.split(",")[0].replace(/["']/g, "").trim();
        add(fonts, fam, where(e));
        add(textColors, c.color, where(e));
        if (hue(c.color)) add(hues, hue(c.color), where(e) + " text");
        const track = parseFloat(c.letterSpacing) / parseFloat(c.fontSize) || 0;
        if (!inCode && t.length > 2 && (c.textTransform === "uppercase" || track > 0.04)) lists.caps.push(`${where(e)} "${t.slice(0, 40)}"`);
        if (!inCode && /mono|courier|menlo|consolas/i.test(fam)) lists.mono.push(`${where(e)} "${t.slice(0, 40)}"`);
        for (const n of e.childNodes) if (n.nodeType === 3 && !inCode && /\S\s*[·•|]\s*\S|^\s*[·•|]\s*$/.test(n.textContent)) { lists.separators.push(`${where(e)} "${t.slice(0, 60)}"`); break; }
        if (!inCode && /^0\d$|^0\d[\s.:]/.test(t)) lists.zeroNumbers.push(`${where(e)} "${t.slice(0, 40)}"`);
        if (!/^inline/.test(c.display) && !/center|right|end/.test(c.textAlign) && !e.closest("td,th,pre,button") && !centered(e, r))
          add(edges, Math.round((r.left - X0 + parseFloat(c.paddingLeft) + parseFloat(c.borderLeftWidth)) * 2) / 2, where(e));
      }
      if (ownText(e) && c.display !== "inline" && !/absolute|fixed/.test(c.position) && !e.closest(`table,pre,${CONTROL}`))
        blocks.push({ e, top: r.top + parseFloat(c.paddingTop), bottom: r.bottom - parseFloat(c.paddingBottom), left: r.left, right: r.right });
      for (const p of ["::before", "::after"]) {
        const q = getComputedStyle(e, p), g = q.content;
        if (/decimal-leading-zero/.test(g)) lists.zeroNumbers.push(`${where(e)}${p} ${g}`);
        if (q.display === "none" || !/^"[^"]*[a-z][^"]*"/i.test(g)) continue;
        if (q.textTransform === "uppercase") lists.caps.push(`${where(e)}${p} ${g}`);
        if (p === "::before" && q.display === "block" && /^H[1-3]$/.test(e.tagName)) lists.kickers.push(`${where(e)}${p} ${g} above "${words(e).slice(0, 40)}"`);
      }
      if (/^H[1-3]$/.test(e.tagName)) {
        const k = e.previousElementSibling, kc = k && css.get(k);
        if (kc && parseFloat(kc.fontSize) < parseFloat(c.fontSize) * 0.75 && words(k) && words(k).split(" ").length <= 6
          && !/^(NAV|UL|OL|TABLE|FIGURE|PRE|BUTTON)$/.test(k.tagName) && r.top - k.getBoundingClientRect().bottom < 40)
          lists.kickers.push(`${where(k)} "${words(k)}" above "${words(e).slice(0, 40)}"`);
      }
      const side = (s) => parseFloat(c[`border${s}Width`]) > 0 && c[`border${s}Style`] !== "none" && seen(c[`border${s}Color`]);
      const bw = (s) => (side(s) ? parseFloat(c[`border${s}Width`]) : 0);
      const drawn = ["Top", "Right", "Bottom", "Left"].filter(side).length;
      const fill = seen(c.backgroundColor) && c.backgroundColor !== ground(e);
      const shadow = c.boxShadow !== "none";
      if (bw("Left") >= 2 && bw("Left") > bw("Top") && bw("Left") > bw("Right")) lists.stripes.push(`${where(e)} ${px(c.borderLeftWidth)}px ${c.borderLeftColor}`);
      if (/gradient\(/.test(c.backgroundImage)) (c.webkitBackgroundClip === "text" || c.backgroundClip === "text" ? lists.gradientText : lists.gradients).push(where(e));
      // A shadow with no blur is a hairline outline, so only blurred ones are listed.
      if (/\) \S+px \S+px (?!0px)[\d.]+px/.test(c.boxShadow) || (c.textShadow !== "none" && !/ 0px$/.test(c.textShadow))) lists.shadows.push(where(e));
      if (fill && hue(c.backgroundColor)) add(hues, hue(c.backgroundColor), where(e) + " fill");
      if (drawn && hue(c.borderLeftColor) && side("Left")) add(hues, hue(c.borderLeftColor), where(e) + " border");
      const corner = [c.borderTopLeftRadius, c.borderTopRightRadius, c.borderBottomRightRadius, c.borderBottomLeftRadius];
      const rounded = corner.find((v) => parseFloat(v) > 0);
      if (rounded && (drawn || fill || shadow || /IMG|VIDEO|CANVAS/.test(e.tagName) || c.overflow !== "visible")) add(radii, rounded.split(" ")[0], where(e));
      if ((drawn >= 3 || fill || shadow) && !inCode && !/^(TR|TD|TH|THEAD|TBODY|HR|IMG|MARK)$/.test(e.tagName)) {
        const round = rounded && (/%/.test(rounded) || parseFloat(rounded) >= r.height / 2 - 1);
        const control = e.closest(CONTROL);
        if (control) { if (control === e && r.width >= 24 && r.height >= 16) controls.add(e); }
        else if (round && r.height <= 40 && r.width > r.height * 1.3 && words(e)) lists.pills.push(`${where(e)} "${words(e).slice(0, 30)}"`);
        else if (r.width >= 60 && r.height >= 24 && !(r.width >= innerWidth - 2 && !deck)) boxes.add(e);
      }
    }
    for (const b of boxes) {
      let o = b.parentElement; while (o && o !== root && !boxes.has(o)) o = o.parentElement;
      if (o && boxes.has(o)) lists.nested.push(`${where(b)} (radius ${px(css.get(b).borderTopLeftRadius)}) in ${name(o)} (radius ${px(css.get(o).borderTopLeftRadius)})`);
    }
    for (const p of new Set([root, ...els])) {
      const kids = [...p.children].filter((k) => css.has(k) && !(k instanceof SVGElement) && !/absolute|fixed/.test(css.get(k).position) && !/^inline/.test(css.get(k).display));
      const rect = kids.map((k) => k.getBoundingClientRect());
      if (!/^(TABLE|THEAD|TBODY|TR|PRE|CODE)$/.test(p.tagName)) for (let i = 1; i < kids.length; i++) {
        const g = Math.round(rect[i].top - rect[i - 1].bottom);
        if (g > 0 && g < 200) add(gaps, g, `${where(kids[i - 1])} + ${name(kids[i])}`);
      }
      const row = kids.filter((k, i) => boxes.has(k) && Math.abs(rect[i].top - rect[kids.findIndex((q) => boxes.has(q))].top) < 3);
      if (row.length >= 3 && Math.max(...row.map((k) => k.offsetWidth)) - Math.min(...row.map((k) => k.offsetWidth)) <= 2) lists.equalRows.push(`${where(p)}: ${row.length} boxes`);
    }
    // Text and framed blocks that sit 0 to 2px above another one, wherever they are in the markup.
    for (const e of [...boxes, ...controls]) if (!/absolute|fixed/.test(css.get(e).position)) {
      const r = e.getBoundingClientRect(), i = blocks.findIndex((b) => b.e === e);
      if (i >= 0) blocks.splice(i, 1);
      blocks.push({ e, framed: true, top: r.top, bottom: r.bottom, left: r.left, right: r.right });
    }
    for (const a of blocks) for (const b of blocks) {
      const g = b.top - a.bottom;
      if (g < -0.5 || g > 2 || Math.min(a.right, b.right) - Math.max(a.left, b.left) < 8) continue;
      if (a.e.contains(b.e) || b.e.contains(a.e)) continue;
      // Rows of one list or one grid may share an edge on purpose.
      if (a.e.parentElement === b.e.parentElement && a.framed && b.framed && name(a.e) === name(b.e)) continue;
      // A column of spans in one parent is a drawn figure, such as a vector.
      if (a.e.parentElement === b.e.parentElement && a.e.tagName === "SPAN" && b.e.tagName === "SPAN") continue;
      if (a.e.closest("li,dl") && b.e.closest("li,dl") && !a.framed && !b.framed) continue;
      lists.touching.push(`${where(a.e)} + ${name(b.e)} ${Math.max(0, Math.round(g))}px "${words(b.e).slice(0, 40)}"`);
    }
    const list = dump(edges, true);
    edgeCount += list.length;
    for (let i = 1; i < list.length; i++) { const d = list[i].value - list[i - 1].value;
      if (d >= 1 && d <= 8) lists.nearEdges.push(`${list[i - 1].value} and ${list[i].value}px (${list[i - 1].eg[0]}, ${list[i].eg[0]})`); }
    boxCount += boxes.size; controlCount += controls.size;
    slides.push({ n: ri + 1, title: words(root.querySelector("h1,h2") || document.createElement("i")).slice(0, 50), sizes: here.size, boxes: boxes.size });
    saved.forEach(([s, t]) => (s.style.cssText = t));
  });
  return { kind: deck ? "deck" : "page", title: document.title, width: innerWidth, height: innerHeight,
    ground: getComputedStyle(document.body).backgroundColor,
    fontSizes: dump(sizes, true), drawingTextSizes: dump(svgSizes, true), fonts: dump(fonts), radii: dump(radii, true),
    textColors: dump(textColors), hues: dump(hues), boxes: boxCount, clickableBoxes: controlCount, leftEdges: edgeCount, gaps: dump(gaps, true), ...lists,
    slides: deck ? slides : undefined };
}

// ---- printing
function report(m) {
  const row = (label, n, detail = "") => console.log(`${label.padEnd(26)}${String(n).padStart(4)}${detail ? "   " + detail : ""}`);
  const vals = (a, u = "") => a.map((x) => `${x.value}${u} (${x.n})`).join(", ");
  const some = (a, k = 3) => a.slice(0, k).join("; ") + (a.length > k ? `; and ${a.length - k} more` : "");
  console.log(`${m.kind}: ${m.title}\nviewport ${m.width}x${m.height}, ground ${m.ground}. A number in brackets is how many elements use the value.\n`);
  if (m.slides) row("slides", m.slides.length);
  row("font sizes", m.fontSizes.length, vals(m.fontSizes, "px"));
  if (m.drawingTextSizes.length) row("text sizes in drawings", m.drawingTextSizes.length, vals(m.drawingTextSizes, "px"));
  row("typefaces", m.fonts.length, vals(m.fonts));
  row("corner radii", m.radii.length, vals(m.radii));
  row("text colors", m.textColors.length);
  row("hues", m.hues.length, vals(m.hues));
  row("boxes", m.boxes);
  row("boxes to click", m.clickableBoxes);
  row("boxes inside boxes", m.nested.length, some(m.nested));
  row("rows of 3+ equal boxes", m.equalRows.length, some(m.equalRows));
  row("left stripes", m.stripes.length, some(m.stripes));
  row("gradients", m.gradients.length, some(m.gradients));
  row("gradient text", m.gradientText.length, some(m.gradientText));
  row("shadows", m.shadows.length, some(m.shadows));
  row("uppercase or tracked text", m.caps.length, some(m.caps));
  row("possible kickers", m.kickers.length, some(m.kickers));
  row("mono outside code", m.mono.length, some(m.mono));
  row("pills", m.pills.length, some(m.pills));
  row("separator characters", m.separators.length, some(m.separators));
  row("zero-padded numbers", m.zeroNumbers.length, some(m.zeroNumbers));
  row(m.slides ? "left edges, all slides" : "left edges", m.leftEdges);
  row("edges 1 to 8px apart", m.nearEdges.length, some(m.nearEdges));
  row("vertical gaps", m.gaps.length, vals(m.gaps.slice().sort((a, b) => b.n - a.n).slice(0, 12), "px") + (m.gaps.length > 12 ? ", and rarer ones" : ""));
  row("gaps of 0 to 2px", m.touching.length, some(m.touching));
  if (m.slides) {
    console.log("\nslides with the most font sizes:");
    for (const s of m.slides.slice().sort((a, b) => b.sizes - a.sizes).slice(0, 5)) console.log(`  slide ${s.n}: ${s.sizes} sizes, ${s.boxes} boxes   ${s.title}`);
  }
}
