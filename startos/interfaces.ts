import { i18n } from './i18n'
import { sdk } from './sdk'
import { uiHostId, uiPort } from './utils'

export const setInterfaces = sdk.setupInterfaces(async ({ effects }) => {
  const uiMulti = sdk.MultiHost.of(effects, uiHostId)
  // StartOS terminates TLS and, for http binds, adds X-Forwarded-Proto: https.
  // SilverBullet derives each address's OAuth issuer and secure cookies from
  // that, so every address (.local, .onion, IP, domain) gets a correct
  // https://<address>/.mcp without pinning a single primaryUrl.
  const origin = await uiMulti.bindPort(uiPort, { protocol: 'http' })

  const ui = sdk.createInterface(effects, {
    name: i18n('Web UI'),
    id: 'ui',
    description: i18n('The SilverBullet web interface'),
    type: 'ui',
    masked: false,
    schemeOverride: null,
    username: null,
    path: '',
    query: {},
  })

  // Same port, published separately so StartOS lists copyable MCP URLs to
  // paste into Claude, Cursor, etc.
  const mcp = sdk.createInterface(effects, {
    name: i18n('MCP Server'),
    id: 'mcp',
    description: i18n(
      'Model Context Protocol endpoint for AI agents (OAuth 2.1 sign-in)',
    ),
    type: 'api',
    masked: false,
    schemeOverride: null,
    username: null,
    path: '/.mcp',
    query: {},
  })

  return [await origin.export([ui, mcp])]
})
