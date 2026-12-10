import { i18n } from './i18n'
import { sdk } from './sdk'
import { dataDir, uiPort, username } from './utils'
import { storeJson } from './fileModels/store.json'

export const main = sdk.setupMain(async ({ effects }) => {
  console.info(i18n('Starting SilverBullet'))

  // Read the generated login password and API token so we can enable
  // SilverBullet's auth and its HTTP API / MCP server.
  const store = await storeJson.read((s) => s).const(effects)
  const password = store?.password
  const apiToken = store?.apiToken

  const appSub = await sdk.SubContainer.of(
    effects,
    { imageId: 'silverbullet' },
    sdk.Mounts.of().mountVolume({
      volumeId: 'main',
      subpath: 'space',
      mountpoint: dataDir,
      readonly: false,
    }),
    'silverbullet-sub',
  )

  return sdk.Daemons.of(effects).addDaemon('primary', {
    subcontainer: appSub,
    exec: {
      // The upstream image's entrypoint launches the server; configure it via SB_* env.
      command: sdk.useEntrypoint(),
      env: {
        SB_HOSTNAME: '0.0.0.0',
        SB_PORT: String(uiPort),
        SB_FOLDER: dataDir,
        // Enable authentication (required for the API token and MCP accounts).
        ...(password ? { SB_USER: `${username}:${password}` } : {}),
        // Administrator API token for the HTTP API and the built-in MCP server.
        ...(apiToken ? { SB_AUTH_TOKEN: apiToken } : {}),
        // SilverBullet's MCP server is enabled by default (SB_MCP=0 disables it);
        // it is left on so AI agents can connect at the /.mcp endpoint.
      },
    },
    ready: {
      display: i18n('Web Interface'),
      fn: () =>
        sdk.healthCheck.checkPortListening(effects, uiPort, {
          successMessage: i18n('The web interface is ready'),
          errorMessage: i18n('The web interface is not ready'),
        }),
    },
    requires: [],
  })
})
