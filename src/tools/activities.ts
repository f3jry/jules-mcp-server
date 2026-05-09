import { JulesClient } from '../client/jules-client.js';
import { ListActivitiesSchema } from '../schemas/index.js';
import { ToolDefinition } from '../types/tool.js';

export function createActivitiesTools(client: JulesClient): ToolDefinition[] {
  return [
    {
      name: 'jules_list_activities',
      description: 'List activities for a Jules session to monitor progress.',
      inputSchema: {
        type: 'object',
        required: ['sessionId'],
        properties: {
          sessionId: { type: 'string', description: 'The session ID, format: sessions/{id}' },
          pageSize: { type: 'number', description: 'Number of items per page (1-100)', minimum: 1, maximum: 100 },
          pageToken: { type: 'string', description: 'Token for pagination' },
        },
      },
      handler: async (params) => {
        const validated = ListActivitiesSchema.parse(params);
        return client.listActivities(validated.sessionId, validated.pageSize, validated.pageToken);
      },
    },
  ];
}
