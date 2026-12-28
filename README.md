<p align="center">
  <img src="icon.png" alt="SilverBullet Logo" width="21%">
</p>

# SilverBullet on StartOS

[SilverBullet](https://silverbullet.md/) 3.0.1 packaged for StartOS. It is a
self-hosted Markdown notebook with a built-in HTTP API and MCP server, so AI
agents can use your notes as long-term memory. Upstream:
<https://github.com/silverbulletmd/silverbullet>. Anything not covered here works
as the upstream docs describe.

User guide: [instructions.md](instructions.md).

## How the package runs SilverBullet 3

SilverBullet 3 removed single-space mode. A data folder must contain
`users.json`, `spaces.json` and `server.json`. Without them, the server opens a
browser wizard, and the API and MCP return 401. Before the daemon starts, the
package brings `/data` to a configured state. It uses only upstream mechanisms,
and it mirrors upstream's boot detection (`startos/provision.ts`):

| Folder state | Action |
| --- | --- |
| Empty (fresh install) | Runs `silverbullet setup /data --admin admin:<pw> --space Notes --at /` |
| Notes but no `spaces.json` (2.x upgrade) | Starts a temporary loopback server and drives upstream's `/.setup/migrate/` API with the existing credentials. Notes, the client encryption salt and `SB_AUTH_TOKEN` are kept. The migration is journaled and resumable. |
| `spaces.json` without `users.json` | Runs `silverbullet setup` without a space |
| Configured | Nothing |

Then, on every start, the package:

- Registers `store.json`'s `apiToken` as the admin's `startos` API token.
  SilverBullet checks Bearer tokens against SHA-256 hashes in `users.json`.
- Reconciles `server.json` keys `mcp`, `runtimeApi` and `search.model` from the
  **Configure AI & Search** action. All other keys stay as the Dashboard left
  them.
- Starts the upstream entrypoint with only `SB_HOSTNAME`, `SB_PORT`, `SB_FOLDER`
  and `SB_UPDATE_CHECK=0`. A configured 3.x server ignores the legacy `SB_USER`,
  `SB_AUTH_TOKEN` and `SB_RUNTIME_API` variables.

## Reference

| Item | Value |
| --- | --- |
| Image | `ghcr.io/silverbulletmd/silverbullet:3.0.1` (with Chromium for the agent runtime), x86_64 and aarch64 |
| Volume | `main`. Subpath `space/` is mounted at `/data`. `store.json` (password, token, settings) is at the volume root. |
| Interfaces | **Web UI** (`/`) and **MCP Server** (`/.mcp`), both on port 3000. StartOS adds `X-Forwarded-Proto: https`, so every address gets its own correct OAuth issuer. |
| Health | `GET /.instance` returns 200. This is upstream's container health probe. |
| Actions | **Get Credentials**: username, password, API token, MCP and API URLs. **Configure AI & Search**: MCP, agent runtime and semantic search, all on by default. |
| Backups | The `main` volume, without `space/search/indexes/`, `space/search/models/` or `space/.chrome-data/`. Those are rebuilt or downloaded again. |
| Dependencies | None |
| SDK | `@start9labs/start-sdk` 5.0.1. The package needs StartOS 0.4.3 or later. The SDK supplies TypeScript, Prettier and ncc. |

### Agent surfaces

The **MCP server** (`/.mcp`) uses OAuth 2.1 with PKCE and dynamic client
registration. Its tools are `search`, `read`, `write`, `edit`, `lua`,
`screenshot` and `help`.

The **HTTP API** uses the Bearer API token:

- `/.fs` reads and writes files, with ETags, If-Match and a three-way merge.
- `/.search/query` searches in `words`, `phrase` or `natural` mode.
- `/.search/related` finds related pages.
- `/.help` returns the API guide.
- `/.runtime/lua` runs Space Lua and needs the agent runtime.

Local semantic search uses IBM Granite Embedding 97M (multilingual).
- A one-time download of about 220 MB.
- About 490 MB of RAM while loaded; it unloads after 5 idle minutes.
- Hybrid ranking with full-text search.

## Development

```
npm ci
npm test                 # unit and contract tests
SB_BINARY=/path/to/silverbullet npm test   # also runs provisioning against a real server
npm run check && npm run build
make x86                 # .s9pk
```

CI copies `/silverbullet` out of the pinned image. It then runs the
real-binary tests (fresh install, 2.x migration, restart, token, search, MCP
discovery) before it builds any package. Every merge to `main` that changes a
file other than Markdown publishes a GitHub release. A Markdown-only merge does
not start the release workflow (`paths-ignore: ['**/*.md']`).
