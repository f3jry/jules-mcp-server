import express, { Request, Response, NextFunction } from 'express';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { JulesClient } from './client/jules-client.js';
import { createAllTools } from './tools/index.js';
import { registerResources } from './resources/index.js';
import { z } from 'zod';

// ── Config ────────────────────────────────────────────────────────────────────

const JULES_API_KEY = process.env.JULES_API_KEY;
const MCP_SECRET_KEY = process.env.MCP_SECRET_KEY;
const PORT = parseInt(process.env.PORT ?? '3323', 10);
const HOST = process.env.HOST ?? '0.0.0.0';
const ALLOWED_ORIGINS = process.env.ALLOWED_ORIGINS ?? '*';

if (!JULES_API_KEY) {
  console.error('❌  JULES_API_KEY environment variable is required');
  process.exit(1);
}

if (!MCP_SECRET_KEY) {
  console.error('❌  MCP_SECRET_KEY environment variable is required');
  console.error('    Generate one with: openssl rand -hex 32');
  process.exit(1);
}

// ── Bearer token auth middleware ───────────────────────────────────────────────

function requireBearerAuth(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers['authorization'];

  if (!authHeader) {
    res.status(401).json({
      error: 'Unauthorized',
      message: 'Missing Authorization header. Use: Authorization: Bearer <MCP_SECRET_KEY>',
    });
    return;
  }

  if (!authHeader.startsWith('Bearer ')) {
    res.status(401).json({
      error: 'Unauthorized',
      message: 'Authorization header must use Bearer scheme',
    });
    return;
  }

  const token = authHeader.slice(7); // strip "Bearer "

  if (token !== MCP_SECRET_KEY) {
    res.status(403).json({
      error: 'Forbidden',
      message: 'Invalid MCP_SECRET_KEY',
    });
    return;
  }

  next();
}

// ── App setup ─────────────────────────────────────────────────────────────────

const app = express();
app.use(express.json());

// CORS
const allowedOrigins = ALLOWED_ORIGINS.split(',').map(o => o.trim());
app.use((req: Request, res: Response, next: NextFunction) => {
  const origin = req.headers.origin ?? 'null';
  if (ALLOWED_ORIGINS === '*' || allowedOrigins.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
  }
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS, DELETE');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, Mcp-Session-Id, Last-Event-ID');
  res.setHeader('Access-Control-Expose-Headers', 'Mcp-Session-Id');
  if (req.method === 'OPTIONS') {
    res.sendStatus(204);
    return;
  }
  next();
});

// Health check — no auth required
app.get('/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok', server: 'jules-mcp-server' });
});

// ── MCP server ────────────────────────────────────────────────────────────────

const julesClient = new JulesClient(JULES_API_KEY);
const tools = createAllTools(julesClient);

function createMcpServer(): McpServer {
  const server = new McpServer({
    name: 'jules-mcp-server',
    version: '1.0.0',
  });

  // Register tools
  for (const tool of tools) {
    const shape: Record<string, z.ZodTypeAny> = {};
    const schema = tool.inputSchema as {
      properties?: Record<string, { type: string; description?: string }>;
      required?: string[];
    };

    if (schema.properties) {
      for (const [key, val] of Object.entries(schema.properties)) {
        const required = schema.required?.includes(key) ?? false;
        let zodType: z.ZodTypeAny;

        if (val.type === 'string') zodType = z.string();
        else if (val.type === 'number') zodType = z.number();
        else if (val.type === 'boolean') zodType = z.boolean();
        else zodType = z.unknown();

        shape[key] = required ? zodType : zodType.optional();
      }
    }

    server.tool(tool.name, tool.description, shape, async (params) => {
      try {
        const result = await tool.handler(params as Record<string, unknown>);
        return {
          content: [{ type: 'text' as const, text: JSON.stringify(result, null, 2) }],
        };
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : String(err);
        return {
          content: [{ type: 'text' as const, text: `Error: ${message}` }],
          isError: true,
        };
      }
    });
  }

  registerResources(server, julesClient);

  return server;
}

// ── MCP endpoint — protected by bearer auth ───────────────────────────────────

app.all('/mcp', requireBearerAuth, async (req: Request, res: Response) => {
  const mcpServer = createMcpServer();
  const transport = new StreamableHTTPServerTransport({
    sessionIdGenerator: undefined, // stateless mode
    enableJsonResponse: true,
  });

  res.on('close', () => {
    transport.close().catch(() => {});
    mcpServer.close().catch(() => {});
  });

  try {
    await mcpServer.connect(transport);
    await transport.handleRequest(req, res, req.body);
  } catch (err) {
    console.error('MCP request error:', err);
    if (!res.headersSent) {
      res.status(500).json({ error: 'Internal server error' });
    }
  }
});

// ── Start ─────────────────────────────────────────────────────────────────────

app.listen(PORT, HOST, () => {
  console.log(`✅  Jules MCP server running at http://${HOST}:${PORT}/mcp`);
  console.log(`🔒  Bearer token auth: ENABLED`);
  console.log(`🔑  Jules API key: ${JULES_API_KEY.slice(0, 8)}...`);
  console.log(`🩺  Health check: http://${HOST}:${PORT}/health`);
});
