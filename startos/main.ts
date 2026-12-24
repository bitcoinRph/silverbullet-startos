import { i18n } from './i18n'
import { sdk } from './sdk'
import {
  managedSettings,
  spaceDir,
  spaceSubpath,
  uiPort,
  username,
} from './utils'
import { Store, storeJson } from './fileModels/store.json'
import { getCredentials } from './actions/getCredentials'
import { prepareSpace } from './prepareSpace'

export const main = sdk.setupMain(async ({ effects }) => {
  console.info(i18n('Starting SilverBullet'))

  // Never launch without auth, including after a damaged/incomplete restore.
  let store: Store | null
  let password: string | null | undefined
  try {
    store = await storeJson.read((s) => s).const(effects)
    password = store?.password
    // Upstream splits `user:pass` at the FIRST colon: colons are valid in
    // passwords, but not in the username. NUL cannot be passed in argv/env.
    // Reject blank credentials, and never normalize stored secrets.
    if (
      typeof username !== 'string' ||
      !username.trim() ||
      username.includes(':') ||
      username.includes('\0') ||
      typeof password !== 'string' ||
      !password.trim() ||
      password.includes('\0')
    ) {
      throw new Error('Invalid credentials')
    }
  } catch {
    // Do not expose JSON/parser errors (which may contain credential bytes),
    // and do not generate a replacement password over restored user data.
    await sdk.action.createOwnTask(effects, getCredentials, 'critical', {
      reason:
        'SilverBullet authentication unavailable. Restore a known-good backup including store.json, then start the service and retrieve your credentials. Existing notes and credentials have not been changed.',
    })
    throw new Error(
      'SilverBullet authentication unavailable; restore a known-good credential backup before starting.',
    )
  }

  const appSub = await sdk.SubContainer.of(
    effects,
    { imageId: 'silverbullet' },
    sdk.Mounts.of().mountVolume({
      volume: sdk.volumes.main,
      subpath: spaceSubpath,
      mountpoint: spaceDir,
      readonly: false,
    }),
    'silverbullet-sub',
  )

  // SilverBullet 3 only serves a configured folder: provision or migrate it
  // here, register the API token and apply the managed settings, all before
  // the server reads them at boot.
  await prepareSpace(
    appSub,
    password,
    store?.apiToken,
    managedSettings(store ?? null),
  )

  return sdk.Daemons.of(effects).addDaemon('primary', {
    subcontainer: appSub,
    exec: {
      command: sdk.useEntrypoint(),
      // The upstream entrypoint uses tini, which must run as PID 1.
      runAsInit: true,
      env: {
        SB_HOSTNAME: '0.0.0.0',
        SB_PORT: String(uiPort),
        SB_FOLDER: spaceDir,
        // StartOS delivers updates; skip upstream's daily call home.
        SB_UPDATE_CHECK: '0',
      },
    },
    ready: {
      display: i18n('Web Interface'),
      fn: async () => {
        try {
          // Upstream's own container health probe: 200 in every boot mode,
          // and the folder is already provisioned by the time we get here.
          const response = await fetch(`http://127.0.0.1:${uiPort}/.instance`, {
            signal: AbortSignal.timeout(3000),
            redirect: 'error',
          })
          if (response.status === 200)
            return {
              result: 'success',
              message: i18n('The web interface is ready'),
            }
        } catch {}
        return {
          result: 'failure',
          message: i18n('The web interface is not ready'),
        }
      },
    },
    requires: [],
  })
})
