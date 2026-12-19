// Shared loader for the long-lived Cloudflare API token used by every script
// that talks to Cloudflare.
//
// Why this exists: the wrangler OAuth session in tools.toml gets revoked or
// expires (refresh tokens die on replay), and then deploy / d1 / tail all fail
// until a human opens a browser. An account-owned API token has no expiration
// on its own, so the whole toolchain stays automatic.
//
// The token lives in .env.cloudflare at the repo root (matched by `.env.*` in
// .gitignore, so it never reaches git and is never printed).
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

export const TOKEN_KEY = 'CLOUDFLARE_API_TOKEN'

/** Repo root, resolved from this file (scripts/lib/ -> ../..). */
export const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..')

const HINT = [
  `[cf] create an account API token at https://dash.cloudflare.com/${'<account-id>'}/api-tokens`,
  '[cf] permissions: Workers Scripts:Edit, Workers R2 Storage:Edit, Workers KV Storage:Edit,',
  '[cf]              D1:Edit, Workers Routes:Edit (zone), Account Settings:Read',
  `[cf] then put "${TOKEN_KEY}=..." in ${join(root, '.env.cloudflare')}`,
].join('\n')

/**
 * Read the API token out of .env.cloudflare.
 * Tolerates a UTF-8 BOM, CRLF, quotes and trailing whitespace.
 * @returns {string} the token
 * @throws when the file or the value is missing/invalid
 */
export function loadCloudflareToken() {
  const envFile = join(root, '.env.cloudflare')
  let raw
  try {
    raw = readFileSync(envFile, 'utf8')
  } catch (error) {
    throw new Error(`cannot read ${envFile}: ${error.message}\n${HINT}`)
  }

  const token = raw
    .replace(/^\uFEFF/, '')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .find((line) => line.startsWith(`${TOKEN_KEY}=`))
    ?.slice(TOKEN_KEY.length + 1)
    .replace(/^"(.*)"$/, '$1')
    .replace(/^'(.*)'$/, '$1')
    .trim()

  if (!token) throw new Error(`${envFile} has no ${TOKEN_KEY}\n${HINT}`)
  // Account tokens are cfat_<...>, user tokens cfut_<...>; both are >=40 chars.
  if (!/^[A-Za-z0-9_-]{40,}$/.test(token)) {
    throw new Error(`${envFile}: ${TOKEN_KEY} does not look like a Cloudflare token\n${HINT}`)
  }
  return token
}

/**
 * Environment for a wrangler child process that uses the token and only the
 * token: an OAuth session in ~/.wrangler would otherwise take precedence.
 * @param {string} token
 */
export function wranglerEnv(token) {
  const env = { ...process.env, [TOKEN_KEY]: token, CI: '1' }
  delete env.CLOUDFLARE_API_KEY
  delete env.CLOUDFLARE_EMAIL
  delete env.CLOUDFLARE_API_USER_SERVICE_KEY
  return env
}

/** Absolute path to the local wrangler CLI, so we never depend on npx/PATH. */
export const wranglerCli = join(root, 'node_modules', 'wrangler', 'wrangler-dist', 'cli.js')
