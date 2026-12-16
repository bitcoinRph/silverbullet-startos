# SilverBullet

SilverBullet is a self-hosted notebook. Your notes are plain Markdown files on
this server, edited in a fast live-preview editor with wiki links, backlinks,
tags, tasks, queries and Space Lua scripting. AI agents can search, read and
write the same notes through SilverBullet's built-in MCP server and HTTP API.

## Getting started

1. Open **Actions** and run **Get Credentials**. Copy the **Password**.
2. Open the **Web UI** interface and log in as `admin` with that password.

No setup wizard is needed: on first start the package creates the `admin`
account and a space called **Notes**.

**Upgrading from 2.x:** on the first start, the package runs SilverBullet's own
migration automatically. Your notes move to `spaces/notes` inside the data
folder, your password and API token keep working, and browsers keep their
offline copy.

## Connect an AI agent (MCP)

1. Run **Get Credentials** and copy the **MCP Server URL**. It is also listed
   under the **MCP Server** interface. It ends in `/.mcp`.
2. Add it as a remote MCP server in your client (Claude, Cursor, VS Code, ...).
3. The client opens a SilverBullet sign-in page. Log in as `admin` and approve
   access (OAuth 2.1). Access lasts 1 hour and renews itself for up to 90 days.

Agents get these tools:

| Tool | What it does |
| --- | --- |
| `search` | Full-text (`words`, `phrase`) or meaning-based (`semantic`) search, up to 50 hits |
| `read` / `write` / `edit` | Read pages, create or replace them, or make exact text edits with revision checks |
| `lua` | Run Space Lua, including queries over tags, backlinks, tasks and attributes. Needs the agent runtime. |
| `screenshot` | Render a page. Needs the agent runtime. |
| `help` | SilverBullet's own guide for agents |

Use the address type that your agent can reach. A `.local` address works on
your LAN. A `.onion` address works over Tor. Each address signs in on its own.

## HTTP API (token)

For scripts, or agents without OAuth, use the **API Token** from Get Credentials:

```
curl -H "Authorization: Bearer $TOKEN" https://<address>/.fs/Inbox.md
curl -X PUT -H "Authorization: Bearer $TOKEN" --data-binary @note.md https://<address>/.fs/Inbox.md
curl -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
     -d '{"query":"project plan","mode":"natural"}' https://<address>/.search/query
```

`GET /.help` returns the full API guide. The token is registered as the
`startos` token of the admin account. The MCP endpoint does not accept it.

## Configure AI & Search

The **Configure AI & Search** action has three switches. All three are on by
default:

- **MCP server**: the `/.mcp` endpoint for agents.
- **Agent runtime**: a headless browser that starts on demand and stops after
  30 idle minutes. Agents use it for `lua` queries over the object index (tags,
  backlinks, tasks) and for screenshots.
- **Local semantic search**: hybrid meaning-plus-keyword search that runs on
  this server.
  - The first start downloads the model once (about 220 MB, from Hugging Face).
  - It uses about 490 MB of RAM while in use.
  - Your notes never leave this server.
  - Full-text search always works, even before the download finishes.

StartOS applies these switches on every start. If you change them in the
SilverBullet Dashboard, the next restart resets them. All other Dashboard
settings are kept.

## Backups

Backups include your notes, accounts and settings. They leave out data that
SilverBullet rebuilds or downloads again by itself: search indexes, the
embedding model and the browser profile.

## Credential recovery

If `store.json` is missing or damaged, the package refuses to start rather than
expose your notes. Restore a known-good backup, start the service, then run
**Get Credentials**. Do not reinstall to fix this.

## Tips for Obsidian users

- To write links in Obsidian's shortest form, set `linkWriteFormat: shortest`
  in `Library/Config` (the default is `full-path`). Bare `[[Name]]` links
  already resolve anywhere in the space.
- Use YAML lists for `tags` and `aliases` in frontmatter.

## More

- [SilverBullet documentation](https://silverbullet.md/)
- [Upstream source](https://github.com/silverbulletmd/silverbullet)
