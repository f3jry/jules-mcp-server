# Jules MCP Server

Unofficial MCP server for the Google Jules API with **Streamable HTTP transport** and **bearer token authentication**. Ready to deploy on Render.

> ⚠️ Independent open-source project, not affiliated with Google.

## Features

- Streamable HTTP transport (MCP spec 2025-03-26)
- 🔒 Bearer token authentication — all `/mcp` requests require `Authorization: Bearer <MCP_SECRET_KEY>`
- 6 tools: list sources, create/list sessions, approve plans, send messages, list activities
- Stateless mode for broad MCP client compatibility
- Zod input validation

## Deploy to Render

### 1. Push this repo to GitHub

```bash
git init
git add .
git commit -m "Initial commit"
gh repo create jules-mcp-server --public --push
# or: git remote add origin https://github.com/YOUR_USERNAME/jules-mcp-server.git && git push -u origin main
```

### 2. Create a Web Service on Render

1. Go to [render.com](https://render.com) → **New → Web Service**
2. Connect your GitHub repo
3. Set:
   - **Build Command:** `npm install && npm run build`
   - **Start Command:** `npm run start`
   - **Environment:** Node

### 3. Set environment variables in Render

| Variable | Value |
|---|---|
| `JULES_API_KEY` | Your Jules API key |
| `MCP_SECRET_KEY` | A long random secret (generate below) |

Generate a secret key:
```bash
openssl rand -hex 32
```

Render sets `PORT` automatically — no need to set it manually.

### 4. Configure your MCP client

```json
{
  "mcpServers": {
    "jules": {
      "type": "streamable-http",
      "url": "https://your-app.onrender.com/mcp",
      "headers": {
        "Authorization": "Bearer YOUR_MCP_SECRET_KEY"
      }
    }
  }
}
```

**Claude Desktop config paths:**
- macOS: `~/Library/Application Support/Claude/claude_desktop_config.json`
- Windows: `%APPDATA%\Claude\claude_desktop_config.json`

## Local Development

```bash
cp .env.example .env
# Edit .env — add JULES_API_KEY and MCP_SECRET_KEY
npm install
npm run dev
# Server at http://127.0.0.1:3323/mcp
```

## Environment Variables

| Variable | Required | Default | Description |
|---|---|---|---|
| `JULES_API_KEY` | ✅ | — | Jules API key |
| `MCP_SECRET_KEY` | ✅ | — | Bearer token for MCP client auth |
| `PORT` | — | `3323` | HTTP port (Render sets automatically) |
| `HOST` | — | `0.0.0.0` | Bind address |
| `ALLOWED_ORIGINS` | — | `*` | CORS origins (comma-separated) |

## Tools

| Tool | Description |
|---|---|
| `jules_list_sources` | List connected GitHub repos |
| `jules_create_session` | Start a new Jules coding session |
| `jules_list_sessions` | List all sessions |
| `jules_approve_plan` | Approve a session's execution plan |
| `jules_send_message` | Send a message to an active agent |
| `jules_list_activities` | Monitor session activity |

## Health Check

`GET /health` — returns `{"status":"ok"}` with no auth required. Render uses this to verify the service is up.

## License

MIT
