import { JulesClient } from '../client/jules-client.js';
import { createSourcesTools } from './sources.js';
import { createSessionsTools } from './sessions.js';
import { createActivitiesTools } from './activities.js';
import { ToolDefinition } from '../types/tool.js';

export function createAllTools(client: JulesClient): ToolDefinition[] {
  return [
    ...createSourcesTools(client),
    ...createSessionsTools(client),
    ...createActivitiesTools(client),
  ];
}
