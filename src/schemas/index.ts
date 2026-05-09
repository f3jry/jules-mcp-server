import { z } from 'zod';

export const ListSourcesSchema = z.object({
  pageSize: z.number().int().min(1).max(100).optional(),
  pageToken: z.string().optional(),
});

export const CreateSessionSchema = z.object({
  prompt: z.string().min(1).max(10000),
  source: z.string().regex(/^sources\/github\/.+\/.+$/, 'Source must be in format: sources/github/owner/repo'),
  title: z.string().min(1).max(200).optional(),
  startingBranch: z.string().optional().default('main'),
  requirePlanApproval: z.boolean().optional().default(false),
});

export const ListSessionsSchema = z.object({
  pageSize: z.number().int().min(1).max(100).optional(),
  pageToken: z.string().optional(),
});

export const ApprovePlanSchema = z.object({
  sessionId: z.string().regex(/^sessions\/.+$/, 'Session ID must be in format: sessions/{id}'),
});

export const SendMessageSchema = z.object({
  sessionId: z.string().regex(/^sessions\/.+$/, 'Session ID must be in format: sessions/{id}'),
  prompt: z.string().min(1).max(10000),
});

export const ListActivitiesSchema = z.object({
  sessionId: z.string().regex(/^sessions\/.+$/, 'Session ID must be in format: sessions/{id}'),
  pageSize: z.number().int().min(1).max(100).optional(),
  pageToken: z.string().optional(),
});

export type ListSourcesParams = z.infer<typeof ListSourcesSchema>;
export type CreateSessionParams = z.infer<typeof CreateSessionSchema>;
export type ListSessionsParams = z.infer<typeof ListSessionsSchema>;
export type ApprovePlanParams = z.infer<typeof ApprovePlanSchema>;
export type SendMessageParams = z.infer<typeof SendMessageSchema>;
export type ListActivitiesParams = z.infer<typeof ListActivitiesSchema>;
