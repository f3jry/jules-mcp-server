import axios, { AxiosInstance } from 'axios';

const JULES_API_BASE = 'https://jules.googleapis.com/v1alpha';

export class JulesClient {
  private client: AxiosInstance;

  constructor(apiKey: string) {
    this.client = axios.create({
      baseURL: JULES_API_BASE,
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      timeout: 30000,
    });
  }

  async listSources(pageSize?: number, pageToken?: string) {
    const params: Record<string, unknown> = {};
    if (pageSize) params.pageSize = pageSize;
    if (pageToken) params.pageToken = pageToken;
    const response = await this.client.get('/sources', { params });
    return response.data;
  }

  async createSession(params: {
    prompt: string;
    source: string;
    title?: string;
    startingBranch?: string;
    requirePlanApproval?: boolean;
  }) {
    const body: Record<string, unknown> = {
      prompt: params.prompt,
      source: params.source,
    };
    if (params.title) body.title = params.title;
    if (params.startingBranch) body.startingBranch = params.startingBranch;
    if (params.requirePlanApproval !== undefined) body.requirePlanApproval = params.requirePlanApproval;

    const response = await this.client.post('/sessions', body);
    return response.data;
  }

  async listSessions(pageSize?: number, pageToken?: string) {
    const params: Record<string, unknown> = {};
    if (pageSize) params.pageSize = pageSize;
    if (pageToken) params.pageToken = pageToken;
    const response = await this.client.get('/sessions', { params });
    return response.data;
  }

  async approvePlan(sessionId: string) {
    // sessionId is in format "sessions/{id}", extract the id
    const response = await this.client.post(`/${sessionId}:approvePlan`, {});
    return response.data;
  }

  async sendMessage(sessionId: string, prompt: string) {
    const response = await this.client.post(`/${sessionId}:sendMessage`, { prompt });
    return response.data;
  }

  async listActivities(sessionId: string, pageSize?: number, pageToken?: string) {
    const params: Record<string, unknown> = {};
    if (pageSize) params.pageSize = pageSize;
    if (pageToken) params.pageToken = pageToken;
    const response = await this.client.get(`/${sessionId}/activities`, { params });
    return response.data;
  }
}
