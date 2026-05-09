import { JulesClient } from '../client/jules-client.js';
import { CreateSessionSchema, ListSessionsSchema, ApprovePlanSchema, SendMessageSchema } from '../schemas/index.js';
import { ToolDefinition } from '../types/tool.js';

export function createSessionsTools(client: JulesClient): ToolDefinition[] {
  return [
    {
      name: 'jules_create_session',
      description: 'Create a new Jules coding session for autonomous development tasks.',
      inputSchema: {
        type: 'object',
        required: ['prompt', 'source'],
        properties: {
          prompt: { type: 'string', description: 'The task prompt for Jules (1-10000 characters)', minLength: 1, maxLength: 10000 },
          source: { type: 'string', description: 'Source path, e.g., sources/github/owner/repo' },
          title: { type: 'string', description: 'Session title (1-200 characters)', minLength: 1, maxLength: 200 },
          startingBranch: { type: 'string', description: 'Git branch to start from (default: main)' },
          requirePlanApproval: { type: 'boolean', description: 'Whether to require plan approval before execution (default: false)' },
        },
      },
      handler: async (params) => {
        const validated = CreateSessionSchema.parse(params);
        return client.createSession(validated);
      },
    },
    {
      name: 'jules_list_sessions',
      description: 'List all your Jules coding sessions.',
      inputSchema: {
        type: 'object',
        properties: {
          pageSize: { type: 'number', description: 'Number of items per page (1-100)', minimum: 1, maximum: 100 },
          pageToken: { type: 'string', description: 'Token for pagination' },
        },
      },
      handler: async (params) => {
        const validated = ListSessionsSchema.parse(params);
        return client.listSessions(validated.pageSize, validated.pageToken);
      },
    },
    {
      name: 'jules_approve_plan',
      description: "Approve a session's execution plan to allow Jules to proceed with changes.",
      inputSchema: {
        type: 'object',
        required: ['sessionId'],
        properties: {
          sessionId: { type: 'string', description: 'The session ID to approve, format: sessions/{id}' },
        },
      },
      handler: async (params) => {
        const validated = ApprovePlanSchema.parse(params);
        return client.approvePlan(validated.sessionId);
      },
    },
    {
      name: 'jules_send_message',
      description: 'Send a message to an active Jules agent.',
      inputSchema: {
        type: 'object',
        required: ['sessionId', 'prompt'],
        properties: {
          sessionId: { type: 'string', description: 'The session ID, format: sessions/{id}' },
          prompt: { type: 'string', description: 'The message to send (1-10000 characters)', minLength: 1, maxLength: 10000 },
        },
      },
      handler: async (params) => {
        const validated = SendMessageSchema.parse(params);
        return client.sendMessage(validated.sessionId, validated.prompt);
      },
    },
  ];
}
