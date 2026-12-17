export interface SessionPayload {
  accountId: string;
  role: string;
}

export interface ISessionStore {
    saveRefreshToken(token: string, payload: SessionPayload, ttlSeconds: number): Promise<void>;
    getRefreshToken(token: string): Promise<SessionPayload | null>;
    revokeRefreshToken(token: string): Promise<void>;
}