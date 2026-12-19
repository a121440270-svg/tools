#!/usr/bin/env node
// Run any wrangler command with the long-lived Cloudflare API token from
// .env.cloudflare, so nothing depends on the OAuth session in tools.toml.
//
//   npm run cf -- d1 list
//   npm run cf -- d1 execute tools --remote --command "select count(*) from page_lang"
//   npm run cf -- tail tools
//   npm run cf -- whoami
//   npm run cf -- deployments list --name tools
//
// Without arguments it prints this usage plus the account the token belongs to.
import { spawnSync } from 'node:child_process'
import { root, loadCloudflareToken, wranglerEnv, wranglerCli } from './lib/cf-token.mjs'

const args = process.argv.slice(2)

if (args.length === 0 || args[0] === '--help' || args[0] === '-h') {
  console.log(
    [
      'Usage: npm run cf -- <wrangler args...>',
      '',
      'Examples:',
      '  npm run cf -- whoami',
      '  npm run cf -- d1 list',
      '  npm run cf -- d1 execute tools --remote --command "select 1"',
      '  npm run cf -- tail tools',
      '  npm run cf -- deployments list --name tools',
      '',
      'The token comes from .env.cloudflare (never printed, never committed).',
    ].join('\n'),
  )
  process.exit(args.length === 0 ? 1 : 0)
}

let token
try {
  token = loadCloudflareToken()
} catch (error) {
  console.error(`[cf] ${error.message}`)
  process.exit(1)
}

const result = spawnSync(process.execPath, [wranglerCli, ...args], {
  cwd: root,
  env: wranglerEnv(token),
  stdio: 'inherit',
})

if (result.error) {
  console.error(`[cf] failed to start wrangler: ${result.error.message}`)
  process.exit(1)
}
process.exit(result.status ?? 1)
