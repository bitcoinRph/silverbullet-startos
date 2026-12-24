import { readFile } from 'node:fs/promises'
import { T } from '@start9labs/start-sdk'
import { i18n } from '../i18n'
import { sdk } from '../sdk'
import { storeJson } from '../fileModels/store.json'
import { spaceSubpath, uiHostId, uiPort, username } from '../utils'

async function urls(effects: T.Effects, id: string) {
  try {
    const host = await sdk.host.getOwn(effects, uiHostId).once()
    return (
      host?.bindings[uiPort]?.interfaces[id]?.addressInfo.nonLocal.format() ??
      []
    )
  } catch {
    return []
  }
}

// Whether StartOS's admin account still exists in SilverBullet (it can be
// renamed or removed from the Dashboard).
async function adminPresent() {
  try {
    const users = JSON.parse(
      await readFile(
        sdk.volumes.main.subpath(`${spaceSubpath}/users.json`),
        'utf8',
      ),
    )
    return users?.[username]?.admin === true
  } catch {
    return null
  }
}

const single = (
  name: string,
  description: string,
  value: string,
  masked = false,
) => ({
  type: 'single' as const,
  name,
  description,
  value,
  masked,
  copyable: true,
  qr: false,
  launchable: false,
})

export const getCredentials = sdk.Action.withoutInput(
  'get-credentials',

  async () => ({
    name: i18n('Get Credentials'),
    description: i18n('Retrieve your SilverBullet login username and password'),
    warning: null,
    allowedStatuses: 'any',
    group: null,
    visibility: 'enabled',
  }),

  async ({ effects }) => {
    const store = await storeJson.read((s) => s).once()
    const [mcpUrls, webUrls, present] = await Promise.all([
      urls(effects, 'mcp'),
      urls(effects, 'ui'),
      adminPresent(),
    ])
    const mcpOn = store?.mcp ?? true

    const notes = [
      'Log in to SilverBullet with the username and password below.',
      mcpOn
        ? 'AI agents: add the MCP Server URL to your MCP client (Claude, Cursor, ...). It signs in through SilverBullet with OAuth 2.1, using the same username and password; the API token does not work for MCP.'
        : 'The MCP server is off. Turn it on with the "Configure AI & Search" action.',
      'Scripts and agents without OAuth can use the HTTP API with the API token as "Authorization: Bearer <token>": /.fs (read/write/delete files), /.search/query (search), /.help (API guide).',
    ]
    if (present === false)
      notes.push(
        `SilverBullet has no "${username}" admin account (it was renamed or removed, or a different admin was created in the setup wizard). Log in with that account instead; the password below does not apply to it. The API token is attached to that admin account.`,
      )

    return {
      version: '1' as const,
      title: 'SilverBullet Credentials',
      message: notes.join('\n\n'),
      result: {
        type: 'group',
        value: [
          single('Username', 'SilverBullet login username.', username),
          single(
            'Password',
            'SilverBullet login password set by StartOS. Changing it in SilverBullet is not reflected here.',
            store?.password ?? 'UNKNOWN',
            true,
          ),
          single(
            'API Token',
            'Bearer token for the HTTP API (/.fs, /.search, /.help, /.runtime). Registered as the "startos" token of the admin account.',
            store?.apiToken ?? 'UNKNOWN',
            true,
          ),
          ...(mcpOn && mcpUrls.length
            ? [
                single(
                  'MCP Server URL',
                  'Paste into your MCP client.',
                  mcpUrls[0],
                ),
              ]
            : []),
          ...(webUrls.length
            ? [
                single(
                  'API Base URL',
                  'Base for /.fs, /.search and /.help.',
                  webUrls[0],
                ),
              ]
            : []),
        ],
      },
    }
  },
)
