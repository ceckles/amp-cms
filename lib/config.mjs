/**
 * config.mjs — runtime agency settings (set via the Agency Console, not env).
 * Stores the AI provider + API key so the owner can paste a key in the UI.
 * The raw key is stored server-side only; the API never returns it.
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { store } from './store.mjs';

const PATH = join(dirname(fileURLToPath(import.meta.url)), '..', 'cms-config.json');
let cfg = existsSync(PATH) ? JSON.parse(readFileSync(PATH, 'utf8')) : {};

export function getConfig() { return cfg; }

export async function reloadConfig() {
  if (store.mode === 'mongodb') {
    const j = await store.getJSON('cms-config.json');
    if (j) cfg = j;
  } else if (existsSync(PATH)) cfg = JSON.parse(readFileSync(PATH, 'utf8'));
}

async function persistConfig() {
  if (store.mode === 'mongodb') { await store.putJSON('cms-config.json', cfg); return; }
  writeFileSync(PATH, JSON.stringify(cfg, null, 2));
}

export async function setConfig(patch) {
  cfg = { ...cfg, ...patch };
  await persistConfig();
  return cfg;
}

/** Anthropic direct uses claude-sonnet-4-6; OpenRouter uses anthropic/claude-sonnet-4. */
export function normalizeModel(provider, model) {
  const p = provider === 'openrouter' ? 'openrouter' : 'anthropic';
  let m = String(model || '').trim();
  if (!m) return p === 'anthropic' ? 'claude-sonnet-4-6' : 'anthropic/claude-sonnet-4';
  if (p === 'anthropic') {
    m = m.replace(/^anthropic\//, '');
    if (m === 'claude-sonnet-4.5') m = 'claude-sonnet-4-6';
  } else if (!m.includes('/')) m = `anthropic/${m}`;
  return m;
}

/** Effective AI credentials — Agency Console only (stored in cms-config / MongoDB). */
export function aiCreds() {
  const key = cfg.apiKey || '';
  let provider = cfg.provider;
  if (!provider && key) provider = key.startsWith('sk-ant') ? 'anthropic' : 'openrouter';
  if (!provider) provider = 'anthropic';
  const model = normalizeModel(provider, cfg.model || '');
  return { key, provider: key ? provider : 'local', model };
}
export function plannerMode() { return aiCreds().provider; }
