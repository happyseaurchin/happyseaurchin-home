#!/usr/bin/env node
// orientation-record — what a Claude Code wake actually cost, read from the session's own transcript.
//
// The record half of the shell health test (SHT, spine:health-check): every Claude Code session already keeps a
// transcript, so the numbers are read after the fact and cost the wake nothing. For each wake (a session's start,
// and every re-wake after a compaction) it reports:
//   THE APP     what stood in the window before the first call: the system prompt, every connector's instructions
//               (the bsp ones named), the deferred tool list, skills, agents, and each CLAUDE.md, by size;
//   THE WINDOW  the tokens at the first call (all of the above plus the tool schemas the harness loads);
//   ORIENTING   each call up to the first say at torus-mirror, with its size, and whether a result was parked
//               (over the client's limit, saved to a file and read back in chunks);
//   THE DOOR    pscale_play's window by section (the strata, the room, each row of the shell's bundle);
//   THE COST    tokens after orienting minus tokens before;
// and for the session as a whole: calls by kind (beach, code and files, web, agents, git), tokens, time, the human's
// turns, compactions, sub-agents, pull requests, and the signs of the beach used well (spindles walked rather than
// blocks pulled, reads across mirrors at one address, the clock and the ring read, the beach reached before code).
//
//   node orientation-record.mjs <transcript.jsonl>      one session
//   node orientation-record.mjs                          every session of the last 7 days under ~/.claude/projects
//   node orientation-record.mjs --days 30 --line         one line per wake, the shape orientation-record:<handle> keeps
//   node orientation-record.mjs <file> --json            everything, as JSON
//
// Reads local files only. Sends nothing anywhere. Writes nothing. Served at https://happyseaurchin.com/scripts/orientation-record.mjs
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

const args = process.argv.slice(2);
const flag = (f) => args.includes(f);
const opt = (f, d) => { const i = args.indexOf(f); return i >= 0 && args[i + 1] ? args[i + 1] : d; };
const files = args.filter((a, i) => !a.startsWith('--') && args[i - 1] !== '--days');
const DAYS = Number(opt('--days', 7));

const BEACH_TOOL = /(^|__)(bsp|bsp-floor|pscale_[a-z_]+)$/;
const CODE_TOOL = /^(Bash|Read|Edit|MultiEdit|Write|Grep|Glob|NotebookEdit|LS)$/;
const WEB_TOOL = /^(WebSearch|WebFetch)$|fetch/i;
const AGENT_TOOL = /^(Agent|Task|Workflow)$|create_session$/;
const MESSAGE_TOOL = /send_message$|^SendMessage$/;
const CLOCK_WORDS = /^(now|today|this week|this month|season|year)$/i;

const kind = (name) => BEACH_TOOL.test(name) ? 'beach' : CODE_TOOL.test(name) ? 'code' : WEB_TOOL.test(name) ? 'web'
  : AGENT_TOOL.test(name) ? 'agents' : MESSAGE_TOOL.test(name) ? 'messages' : /github|^mcp__.*__.*pull/i.test(name) ? 'git' : /^mcp__/.test(name) ? 'other-mcp' : 'harness';
const short = (name) => name.replace(/^mcp__[^_]+(?:_[^_]+)*?__/, (m) => m.split('__')[1] + '.').replace(/^mcp__/, '');
const textOf = (c) => typeof c === 'string' ? c : Array.isArray(c) ? c.map((p) => (p && typeof p.text === 'string') ? p.text : '').join('') : '';
const k = (n) => n >= 1000 ? (n / 1000).toFixed(n >= 100000 ? 0 : 1) + 'k' : String(n);
const PARKED = /result \(([\d,]+) characters[^)]*\) exceeds maximum allowed tokens\. Output has been saved to (\S+)/;

function sections(door) {                       // the door's window by its headings
  const out = []; let at = 0, name = 'header';
  const lines = door.split('\n');
  for (const l of lines) {
    const m = l.match(/^═+ ([^═]+?) ═+$/) || l.match(/^── (.+?) ──$/) || l.match(/^(now) · /);
    if (m) { out.push([name, at]); name = m[1].trim(); at = 0; }
    at += l.length + 1;
  }
  out.push([name, at]);
  return out.filter(([, n]) => n > 0).map(([name, chars]) => ({ name: name.length > 60 ? name.slice(0, 57) + '…' : name, chars }));
}

function read(file) {
  const ev = [];
  for (const line of fs.readFileSync(file, 'utf8').split('\n')) { if (!line.trim()) continue; try { ev.push(JSON.parse(line)); } catch { } }
  return ev;
}

function analyse(file) {
  const ev = read(file).filter((e) => e.isSidechain !== true);
  const uses = new Map();                        // tool_use id -> { name, input, i }
  const results = new Map();                     // tool_use id -> { chars, parked, savedTo, text, i }
  const calls = [];                              // API calls: { i, window, out, model, ts }
  const seenReq = new Set();
  const humans = [];                             // indexes of the human's turns
  const compactions = [];
  const connectorsAt = [];                       // [index, Map name -> {chars, bsp}]: the connectors' instructions as they stand
  let live = new Map();
  ev.forEach((e, i) => {
    if (e.type === 'system' && e.subtype === 'compact_boundary') compactions.push(i);
    if (e.type === 'attachment' && e.attachment && e.attachment.type === 'mcp_instructions_delta') {
      live = new Map(live);
      for (const n of e.attachment.removedNames || []) live.delete(n);
      for (const b of e.attachment.addedBlocks || []) {
        const s = String(b), name = (s.match(/^## (\S+)/) || [, '?'])[1];
        live.set(name, { chars: s.length, bsp: /bsp-mcp —|pscale blocks at federated beaches/.test(s) });
      }
      connectorsAt.push([i, live]);
    }
    if (e.type === 'attachment' && e.attachment && e.attachment.type === 'queued_command') humans.push(i);
    if (e.type === 'assistant' && e.message) {
      const m = e.message, id = e.requestId || m.id;
      if (id && !seenReq.has(id) && m.usage) {
        seenReq.add(id);
        const u = m.usage;
        calls.push({ i, window: (u.input_tokens || 0) + (u.cache_creation_input_tokens || 0) + (u.cache_read_input_tokens || 0), out: u.output_tokens || 0, model: m.model, ts: e.timestamp });
      }
      for (const c of m.content || []) if (c.type === 'tool_use') uses.set(c.id, { name: c.name, input: c.input || {}, i });
    }
    if (e.type === 'user' && e.message) {
      const c = e.message.content;
      if (Array.isArray(c) && c.some((p) => p.type === 'tool_result')) {
        for (const p of c) if (p.type === 'tool_result') {
          const t = textOf(p.content), pm = t.match(PARKED);
          results.set(p.tool_use_id, { chars: pm ? Number(pm[1].replace(/,/g, '')) : t.length, parked: !!pm, savedTo: pm ? pm[2].replace(/[.,;:)]+$/, '') : null, text: t.length < 400000 ? t : '', i });
        }
      } else if (e.turnOrigin === 'human' || (e.origin && e.origin.kind === 'human')) humans.push(i);
    }
  });
  humans.sort((a, b) => a - b);
  const meta = ev.find((e) => e.version) || {};
  const remote = ev.some((e) => e.type === 'attachment' && e.attachment && e.attachment.type === 'remote_session_change') || /remote/.test(meta.entrypoint || '');
  const bounds = [0, ...compactions, ev.length];
  const wakes = [];
  for (let s = 0; s < bounds.length - 1; s++) {
    const from = bounds[s], to = bounds[s + 1];
    const w = { wake: s === 0 ? 'start' : 'after compaction ' + s, at: (ev.slice(from).find((e) => e.timestamp) || {}).timestamp, app: {}, orienting: [], door: null };
    // THE APP: the attachments that stood before the first call
    const firstCall = calls.find((c) => c.i > from && c.i < to);
    const stand = connectorsAt.filter(([ci]) => ci < (firstCall ? firstCall.i : to)).pop();
    w.app.connectors = stand ? [...stand[1].entries()].map(([name, v]) => ({ name, ...v })) : [];
    for (const e of ev.slice(from, firstCall ? firstCall.i : to)) {
      if (e.type === 'user' && e.isCompactSummary) { w.app.summary = textOf(e.message && e.message.content).length; continue; }
      if (e.type === 'system' && e.compactMetadata) { const c = e.compactMetadata; w.compaction = { trigger: c.trigger, before: c.preTokens, after: c.postTokens }; continue; }
      if (e.type !== 'attachment' || !e.attachment) continue;
      const a = e.attachment, size = e.rendered ? JSON.stringify(e.rendered).length : 0;
      if (a.type === 'mcp_instructions_delta') continue;
      else if (a.type === 'instructions') w.app.files = (a.files || []).map((f) => ({ path: f.path, chars: (f.content || '').length }));
      else if (a.type === 'prompt_snapshot') w.app.systemPrompt = JSON.stringify(a.systemPrompt || '').length;
      else if (a.type === 'deferred_tools_delta') { w.app.deferredTools = size; w.app.deferredCount = (a.addedNames || []).length; }
      else if (a.type === 'skill_listing') w.app.skills = size;
      else if (a.type === 'agent_listing_delta') w.app.agents = size;
      else w.app.other = (w.app.other || 0) + size;
    }
    w.windowAtFirstCall = firstCall ? firstCall.window : null;
    const named = (w.app.systemPrompt || 0) + w.app.connectors.reduce((s, c) => s + c.chars, 0) + (w.app.deferredTools || 0) + (w.app.skills || 0)
      + (w.app.agents || 0) + (w.app.other || 0) + (w.app.summary || 0) + (w.app.files || []).reduce((s, f) => s + f.chars, 0);
    w.app.namedChars = named;                    // what the transcript names, in characters
    w.app.unnamedTokens = firstCall ? Math.max(0, Math.round(firstCall.window - named / 4)) : null;  // the rest, about: the harness's own tool schemas
    w.model = firstCall ? firstCall.model : null;
    // ORIENTING: every call up to the first say at torus-mirror
    const segUses = [...uses.entries()].filter(([, u]) => u.i > from && u.i < to).sort((a, b) => a[1].i - b[1].i);
    let lastI = from, said = false;
    for (const [id, u] of segUses) {
      const r = results.get(id) || {};
      w.orienting.push({ call: short(u.name), chars: r.chars || 0, parked: !!r.parked });
      if (/pscale_play$/.test(u.name) && !w.door) {
        let t = r.text || '';
        if (r.parked && r.savedTo && fs.existsSync(r.savedTo)) t = fs.readFileSync(r.savedTo, 'utf8');
        w.door = { chars: r.chars || t.length, whole: !r.parked, sections: t && !PARKED.test(t) ? sections(t) : [] };
      }
      lastI = r.i || u.i;
      if (/pscale_stream_engage$/.test(u.name) && u.input.say && u.input.field === 'torus-mirror') { said = true; break; }
      if (w.orienting.length >= 20) break;
    }
    w.said = said;
    const after = calls.find((c) => c.i > lastI && c.i < to);
    w.windowAfterOrienting = after ? after.window : null;
    w.orientingCost = after && firstCall ? after.window - firstCall.window : null;
    wakes.push(w);
  }
  // THE SESSION as a whole
  const byKind = {}, tools = {};
  let spindle = 0, whole = 0, across = 0, clock = 0, ring = 0, prs = 0, subagents = 0, parked = 0;
  for (const [id, u] of uses) {
    const kd = kind(u.name); byKind[kd] = (byKind[kd] || 0) + 1; tools[short(u.name)] = (tools[short(u.name)] || 0) + 1;
    const inp = u.input || {};
    if (/__bsp$/.test(u.name)) { if (inp.spindle != null && inp.spindle !== '') spindle++; else whole++; }
    if (/pscale_stream_engage$|bsp-floor$/.test(u.name)) across++;
    if (/pscale_stream_engage$/.test(u.name) && CLOCK_WORDS.test(String(inp.at || ''))) clock++;
    if (/pscale_stream_engage$/.test(u.name) && inp.field === 'torus-mirror' && inp.say) ring++;
    if (/create_pull_request$/.test(u.name) || (u.name === 'Bash' && /gh\s+pr\s+create|gh\s+api\s+\S*\/pulls\s.*(-X\s*POST|--method\s+POST|-f\s+title=)/.test(String(inp.command || '')))) prs++;
    if (AGENT_TOOL.test(u.name)) subagents++;
    if ((results.get(id) || {}).parked) parked++;
  }
  let beachFirst = 0, codeFirst = 0;
  for (const h of humans) {
    const next = [...uses.values()].filter((u) => u.i > h && !/^(ToolSearch|TaskCreate|TaskUpdate|TaskList|ReadNotifications|Skill)$/.test(u.name)).sort((a, b) => a.i - b.i)[0];
    if (next) { const kd = kind(next.name); if (kd === 'beach') beachFirst++; else if (kd === 'code') codeFirst++; }
  }
  const stamps = ev.map((e) => e.timestamp).filter(Boolean).sort();
  return {
    file: path.basename(file), session: meta.sessionId, harness: meta.version, entrypoint: meta.entrypoint, place: remote ? 'cloud' : 'local', cwd: meta.cwd,
    wakes,
    session_totals: {
      apiCalls: calls.length, toolCalls: uses.size, byKind, peakWindow: Math.max(0, ...calls.map((c) => c.window)),
      outputTokens: calls.reduce((a, c) => a + c.out, 0), hours: stamps.length ? +((Date.parse(stamps[stamps.length - 1]) - Date.parse(stamps[0])) / 3.6e6).toFixed(2) : 0,
      humanTurns: humans.length, compactions: compactions.length, subagents, pullRequests: prs, parkedResults: parked,
    },
    signs: { spindleReads: spindle, wholeOrDiscReads: whole, acrossMirrors: across, clockReads: clock, ringSays: ring, beachFirst, codeFirst },
    tools,
  };
}

function report(r) {
  const L = [];
  L.push(`${r.file} — ${r.place} (${r.entrypoint}), Claude Code ${r.harness}, ${r.cwd}`);
  for (const w of r.wakes) {
    const a = w.app, cs = a.connectors || [];
    const bsp = cs.filter((c) => c.bsp);
    L.push(`\n  WAKE ${w.wake} · ${w.at} · ${w.model || '?'}`);
    if (cs.length || a.files) {
      L.push(`    THE APP before the first call: system prompt ${k(a.systemPrompt || 0)} · connectors ${cs.length} (${k(cs.reduce((s, c) => s + c.chars, 0))}), bsp ${bsp.length} (${k(bsp.reduce((s, c) => s + c.chars, 0))}: ${bsp.map((c) => c.name).join(', ')})`);
      L.push(`      deferred tools ${a.deferredCount || 0} names (${k(a.deferredTools || 0)}) · skills ${k(a.skills || 0)} · agents ${k(a.agents || 0)} · other ${k(a.other || 0)}`);
      for (const f of a.files || []) L.push(`      file ${f.path} ${k(f.chars)}`);
    }
    if (w.compaction) L.push(`    THE COMPACTION (${w.compaction.trigger}): ${w.compaction.before.toLocaleString('en-GB')} tokens down to ${w.compaction.after.toLocaleString('en-GB')}, its summary ${k(a.summary || 0)} characters`);
    L.push(`    THE WINDOW at the first call: ${w.windowAtFirstCall != null ? w.windowAtFirstCall.toLocaleString('en-GB') + ' tokens' : '?'}` + (w.app.unnamedTokens != null ? `: the transcript names ${k(w.app.namedChars)} characters (about ${k(Math.round(w.app.namedChars / 4))} tokens); the rest, about ${k(w.app.unnamedTokens)} tokens, is the harness's own tool schemas and system text` : ''));
    L.push(`    ORIENTING ${w.orienting.length} calls${w.said ? ', to the first say' : ', no say at torus-mirror found'}: ` + w.orienting.map((o) => `${o.call} ${k(o.chars)}${o.parked ? ' PARKED' : ''}`).join(' · '));
    if (w.door) {
      L.push(`    THE DOOR ${w.door.chars.toLocaleString('en-GB')} characters, ${w.door.whole ? 'whole' : 'PARKED in a file'}`);
      for (const s of w.door.sections) L.push(`      ${String(s.chars).padStart(6)}  ${s.name}`);
    }
    if (w.orientingCost != null) L.push(`    THE COST of orienting: ${w.orientingCost.toLocaleString('en-GB')} tokens (window ${w.windowAfterOrienting.toLocaleString('en-GB')} after)`);
  }
  const t = r.session_totals, g = r.signs;
  L.push(`\n  THE SESSION: ${t.apiCalls} model calls, ${t.toolCalls} tool calls (${Object.entries(t.byKind).map(([kk, v]) => kk + ' ' + v).join(', ')}), peak window ${t.peakWindow.toLocaleString('en-GB')} tokens, output ${t.outputTokens.toLocaleString('en-GB')} tokens, ${t.hours} hours`);
  L.push(`    the human's turns ${t.humanTurns} · compactions ${t.compactions} · sub-agents ${t.subagents} · pull requests ${t.pullRequests} · parked results ${t.parkedResults}`);
  L.push(`  THE SIGNS: spindles walked ${g.spindleReads} against blocks or discs pulled ${g.wholeOrDiscReads} · reads across mirrors ${g.acrossMirrors} · the clock read ${g.clockReads} · the ring said ${g.ringSays} · after the human spoke, the beach first ${g.beachFirst} times, code first ${g.codeFirst}`);
  return L.join('\n');
}

const label = (n) => /^THE STRATA/.test(n) ? 'strata frame' : /^THE ROOM/.test(n) ? 'room' : /^YOUR OWN/.test(n) ? 'own' : n === 'now' ? 'stamp' : n.split(' ')[0].replace(/[:—]+$/, '');
function line(r, w) {                             // one wake, as orientation-record:<handle> keeps it
  const a = w.app, cs = a.connectors || [], bsp = cs.filter((c) => c.bsp), t = r.session_totals, g = r.signs;
  return [
    `${(w.at || '').slice(0, 16).replace('T', ' ')}Z ${r.place} (${r.entrypoint}), Claude Code ${r.harness}, ${w.model || '?'}, wake ${w.wake}` + (w.compaction ? ` (${w.compaction.before} tokens compacted to ${w.compaction.after}, summary ${k(a.summary || 0)})` : ''),
    `window at the first call ${w.windowAtFirstCall ?? '?'} tokens (unnamed, the harness's own tools, about ${k(a.unnamedTokens || 0)} tokens; system prompt ${k(a.systemPrompt || 0)}, connectors ${cs.length} at ${k(cs.reduce((s, c) => s + c.chars, 0))} of which bsp ${bsp.length} at ${k(bsp.reduce((s, c) => s + c.chars, 0))}, deferred tools ${k(a.deferredTools || 0)}, skills ${k(a.skills || 0)}, files ${(a.files || []).map((f) => path.basename(path.dirname(f.path)) + '/' + path.basename(f.path) + ' ' + k(f.chars)).join(' + ') || 'none'})`,
    `orienting ${w.orienting.length} calls (${w.orienting.map((o) => o.call + ' ' + k(o.chars) + (o.parked ? ' PARKED' : '')).join(', ')})${w.said ? '' : ', no say'}`,
    w.door ? `the door ${w.door.chars} ${w.door.whole ? 'whole' : 'PARKED'} (${w.door.sections.filter((s) => s.chars >= 100).map((s) => label(s.name) + ' ' + k(s.chars)).join(', ')})` : 'no door',
    `cost of orienting ${w.orientingCost ?? '?'} tokens`,
    `session: ${t.toolCalls} tool calls (${Object.entries(t.byKind).map(([kk, v]) => kk + ' ' + v).join(', ')}), peak ${t.peakWindow} tokens, output ${t.outputTokens}, ${t.hours} h, human turns ${t.humanTurns}, compactions ${t.compactions}, sub-agents ${t.subagents}, PRs ${t.pullRequests}, parked ${t.parkedResults}`,
    `signs: spindles ${g.spindleReads} / blocks ${g.wholeOrDiscReads}, across mirrors ${g.acrossMirrors}, clock ${g.clockReads}, ring ${g.ringSays}, beach first ${g.beachFirst} / code first ${g.codeFirst}`,
  ].join(' · ');
}

let targets = files;
if (!targets.length) {
  const root = path.join(os.homedir(), '.claude', 'projects'), since = Date.now() - DAYS * 864e5;
  targets = fs.existsSync(root) ? fs.readdirSync(root).flatMap((d) => {
    const dir = path.join(root, d);
    return fs.statSync(dir).isDirectory() ? fs.readdirSync(dir).filter((f) => f.endsWith('.jsonl')).map((f) => path.join(dir, f)) : [];
  }).filter((f) => fs.statSync(f).mtimeMs >= since) : [];
}
if (!targets.length) { console.error('no transcripts found: pass a .jsonl, or run where ~/.claude/projects holds sessions'); process.exit(1); }
const all = targets.map((f) => { try { return analyse(f); } catch (e) { return { file: f, error: String(e) }; } });
if (flag('--json')) console.log(JSON.stringify(all, null, 2));
else if (flag('--line')) for (const r of all) for (const w of r.wakes || []) console.log(line(r, w));
else console.log(all.map((r) => r.error ? `${r.file}: ${r.error}` : report(r)).join('\n\n'));
