// Constants and helpers shared across the package codebase.

// Port SilverBullet's web server listens on inside the container (SB_PORT).
// The web UI, the HTTP file API, and the built-in MCP server are all served
// on this single port.
export const uiPort = 3000

// Login username paired with the generated password (passed via SB_USER).
export const username = 'admin'

// Where the SilverBullet "space" (your Markdown files) lives in the container.
// SilverBullet 3.x uses /data by default (/space is deprecated). The main
// volume is mounted here via a dedicated subpath so package state (store.json)
// stays out of the user's space folder.
export const dataDir = '/data'
