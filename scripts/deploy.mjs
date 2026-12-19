#!/usr/bin/env node
// Deploy .output with the long-lived Cloudflare API token instead of the OAuth
// session that scripts/wrangler-refresh.mjs keeps in tools.toml. Same approach
// as D:/code/html/studio/scripts/deploy.mjs.
//
// OAuth refresh tokens get revoked (a replayed one kills the whole lineage), and
// when that happens every deploy is blocked until a human opens a browser. An
// account API token does not expire on its own, so this path stays automatic.
//
// Token setup: see scripts/lib/cf-token.mjs.
import { spawnSync } from 'node:child_process'
import { root, loadCloudflareToken, wranglerEnv, wranglerCli } from './lib/cf-token.mjs'

let token
try {
  token = loadCloudflareToken()
} catch (error) {
  console.error(`[deploy] ${error.message}`)
  process.exit(1)
}

// Extra args are forwarded, e.g. `node scripts/deploy.mjs --dry-run`.
const extraArgs = process.argv.slice(2)
console.log('[deploy] wrangler deploy (API token)')
const result = spawnSync(process.execPath, [wranglerCli, 'deploy', ...extraArgs], {
  cwd: root,
  env: wranglerEnv(token),
  stdio: 'inherit',
})

if (result.error) {
  console.error(`[deploy] failed to start wrangler: ${result.error.message}`)
  process.exit(1)
}
process.exit(result.status ?? 1)
