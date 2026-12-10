import { i18n } from '../i18n'
import { sdk } from '../sdk'
import { storeJson } from '../fileModels/store.json'
import { username } from '../utils'

export const getCredentials = sdk.Action.withoutInput(
  'get-credentials',

  async ({ effects }) => ({
    name: i18n('Get Credentials'),
    description: i18n('Retrieve your SilverBullet login username and password'),
    warning: null,
    allowedStatuses: 'any',
    group: null,
    visibility: 'enabled',
  }),

  async ({ effects }) => {
    const store = await storeJson.read((s) => s).once()
    const password = store?.password
    const apiToken = store?.apiToken

    return {
      version: '1' as const,
      title: 'SilverBullet Credentials',
      message:
        'Use the username and password to log in to SilverBullet.\n\n' +
        'For AI agents and automation, SilverBullet 3 exposes its HTTP API and a ' +
        'built-in MCP (Model Context Protocol) server on the same address as the ' +
        'web interface:\n' +
        '• MCP endpoint (OAuth 2.1): <your SilverBullet URL>/.mcp\n' +
        '• HTTP file API: <your SilverBullet URL>/.fs\n\n' +
        'The API Token below is the administrator token (SB_AUTH_TOKEN). Send it ' +
        'as an "Authorization: Bearer <token>" header to the HTTP API. Remote MCP ' +
        'clients that support OAuth 2.1 (such as Claude) authorize through the ' +
        'MCP endpoint and sign in with the username and password above.',
      result: {
        type: 'group',
        value: [
          {
            type: 'single',
            name: 'Username',
            description: 'SilverBullet login username.',
            value: username,
            masked: false,
            copyable: true,
            qr: false,
          },
          {
            type: 'single',
            name: 'Password',
            description: 'SilverBullet login password.',
            value: password ?? 'UNKNOWN',
            masked: true,
            copyable: true,
            qr: false,
          },
          {
            type: 'single',
            name: 'API Token',
            description:
              'Administrator API token for the HTTP API and MCP server. Send as "Authorization: Bearer <token>".',
            value: apiToken ?? 'UNKNOWN',
            masked: true,
            copyable: true,
            qr: false,
          },
        ],
      },
    }
  },
)
