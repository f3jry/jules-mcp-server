import { JulesClient } from '../client/jules-client.js';
import { ListSourcesSchema } from '../schemas/index.js';
import { ToolDefinition } from '../types/tool.js';

export function createSourcesTools(client: JulesClient): ToolDefinition[] {
  return [
    {
      name: 'jules_list_sources',
      description: 'List your connected GitHub sources available for Jules coding sessions.',
      inputSchema: {
        type: 'object',
        properties: {
          pageSize: { type: 'number', description: 'Number of items per page (1-100)', minimum: 1, maximum: 100 },
          pageToken: { type: 'string', description: 'Token for pagination' },
        },
      },
      handler: async (params) => {
        const validated = ListSourcesSchema.parse(params);
        return client.listSources(validated.pageSize, validated.pageToken);
      },
    },
  ];
}
