# Wrist MCP server

Gives Claude Desktop, Claude Code or any MCP client read-only access to your Wrist captures.

The iPhone app saves each capture to your Obsidian vault as a Markdown note (Settings › Obsidian, a Wrist Pro feature). This server runs on your Mac and reads those notes, so your captures don't go anywhere new. The server itself sends nothing over the network.

## Get Wrist

Wrist is a voice-notes app for Apple Watch and iPhone: tap your Watch, say the thought, and your iPhone transcribes it on device. It's free to capture; syncing captures to your Obsidian vault, which this server reads, is part of Wrist Pro, a one-time purchase.

- [Wrist on the App Store](https://apps.apple.com/app/apple-store/id6816481616?pt=129065641&ct=wrist-mcp-readme&mt=8)
- [wrist.distyll.uk](https://wrist.distyll.uk/) and the [set-up guide for this server](https://wrist.distyll.uk/support#mcp)

## Requirements

- A Mac with [Node.js](https://nodejs.org) 20 or later
- Wrist on your iPhone with Obsidian export turned on (Settings › Obsidian), and the vault synced to this Mac through iCloud Drive or Obsidian Sync

## Install

The server is on npm as [`wrist-mcp`](https://www.npmjs.com/package/wrist-mcp), so `npx` can run it without a separate install.

**Claude Code**

```sh
claude mcp add wrist -- npx -y wrist-mcp --vault "/path/to/your/vault/Wrist"
```

**Claude Desktop** (`claude_desktop_config.json`)

```json
{
  "mcpServers": {
    "wrist": {
      "command": "npx",
      "args": ["-y", "wrist-mcp", "--vault", "/path/to/your/vault/Wrist"]
    }
  }
}
```

Any other MCP client: run `npx -y wrist-mcp --vault "/path/to/your/vault/Wrist"` as a stdio server. It is in the [MCP Registry](https://registry.modelcontextprotocol.io) as `io.github.mt-atkins/wrist-mcp`.

**From source**

```sh
git clone https://github.com/mt-atkins/wrist-mcp.git
cd wrist-mcp
npm install          # also builds dist/
node dist/src/index.js --vault "/path/to/your/vault/Wrist"
```

An iCloud Drive Obsidian vault lives at `~/Library/Mobile Documents/iCloud~md~obsidian/Documents/<Vault>`. You can also set `WRIST_VAULT` instead of passing `--vault`.

## Tools

| Tool | What it does |
|---|---|
| `wrist_search_captures` | Keyword search over titles, tags, summaries, to-dos and transcripts. Optional `days` filter. |
| `wrist_get_capture` | One capture in full: summary, to-dos, transcript, and which models transcribed and summarized it. |
| `wrist_list_open_todos` | Unticked to-dos across captures, newest first. |
| `wrist_recent_captures` | What you captured in the last N days. |

All tools are read-only and return both text and structured JSON.

## On Glama

[![Wrist MCP server on Glama](https://glama.ai/mcp/servers/mt-atkins/wrist-mcp/badges/score.svg)](https://glama.ai/mcp/servers/mt-atkins/wrist-mcp)

This server is listed in the [Glama MCP directory](https://glama.ai/mcp/servers/mt-atkins/wrist-mcp). There you can browse the four tools and their schemas and check the server's quality score before you install it.

## Develop

```sh
npm test    # compiles and runs the parser/search tests
npx @modelcontextprotocol/inspector node dist/src/index.js --vault /path/to/Wrist
```

The note format is defined by `ObsidianExporter.markdown(for:)` in the iOS app. `test/vault.test.ts` pins that format, so change both together.

### Release

1. Set the new version: `npm version 0.1.1 --no-git-tag-version` updates `package.json` and `package-lock.json`; then change it by hand in `server.json` (twice) and in `src/index.ts`. `node scripts/check-release.mjs` fails if any of them disagree. Merge that to `main`.
2. From a checkout of `main`: `npm ci && npm test && npm publish`.
3. Push the tag (`git tag v0.1.1 && git push origin v0.1.1`). The "Publish to MCP Registry" workflow checks the tag is on `main`, waits for that version on npm, then publishes `server.json` to the registry.

## License

MIT. See [LICENSE](LICENSE).
