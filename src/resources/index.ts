import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { JulesClient } from '../client/jules-client.js';

export function registerResources(server: McpServer, client: JulesClient): void {
  server.resource(
    'jules-sources',
    'jules://sources',
    async (uri) => {
      const data = await client.listSources();
      return {
        contents: [{
          uri: uri.href,
          mimeType: 'application/json',
          text: JSON.stringify(data, null, 2),
        }],
      };
    }
  );
}
