import { i18n } from '../i18n'
import { sdk } from '../sdk'
import { storeJson } from '../fileModels/store.json'

const { InputSpec, Value } = sdk

const inputSpec = InputSpec.of({
  mcp: Value.toggle({
    name: 'MCP server',
    description:
      'Serve SilverBullet’s built-in Model Context Protocol endpoint at /.mcp so AI agents (Claude, Cursor, ...) can read, search, write and edit notes after an OAuth sign-in with your SilverBullet account.',
    default: true,
  }),
  agentRuntime: Value.toggle({
    name: 'Agent runtime (headless browser)',
    description:
      'Lets agents run Space Lua and queries over the object index (tags, backlinks, tasks, attributes), render pages and take screenshots, via the MCP lua/screenshot tools and /.runtime API. Starts a headless Chromium on demand and stops it after 30 idle minutes.',
    default: true,
  }),
  semanticSearch: Value.toggle({
    name: 'Local semantic search',
    description:
      'Adds meaning-based (hybrid) search for people and agents using a local embedding model. One-time ~220 MB model download; ~490 MB RAM only while in use. Your notes never leave this server. Off means fast full-text search only.',
    default: true,
  }),
})

export const configureAgents = sdk.Action.withInput(
  'configure-agents',

  async () => ({
    name: i18n('Configure AI & Search'),
    description: i18n(
      'Turn the MCP server, the agent runtime and local semantic search on or off',
    ),
    warning: null,
    allowedStatuses: 'any',
    group: null,
    visibility: 'enabled',
  }),

  inputSpec,

  async () => {
    const store = await storeJson.read((s) => s).once()
    return {
      mcp: store?.mcp ?? true,
      agentRuntime: store?.agentRuntime ?? true,
      semanticSearch: store?.semanticSearch ?? true,
    }
  },

  // main.ts reads the store reactively, so saving restarts SilverBullet with
  // the new settings reconciled into server.json.
  async ({ effects, input }) => {
    await storeJson.merge(effects, {
      mcp: input.mcp,
      agentRuntime: input.agentRuntime,
      semanticSearch: input.semanticSearch,
    })
  },
)
