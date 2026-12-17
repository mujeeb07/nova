import type { ISessionStore, SessionPayload } from "../../application/interfaces/ISessionStore";
import { redisClient } from "../db/config/redis_config";

export class RedisSessionStore implements ISessionStore {
  private readonly PREFIX = "refresh_token:";

  private buildKey(token: string): string {
    return `${this.PREFIX}${token}`;
  }

  async saveRefreshToken( token: string, payload: SessionPayload, ttlSeconds: number ): Promise<void> {
    await redisClient.set( this.buildKey(token), JSON.stringify(payload), { EX: ttlSeconds } );
  }

  async getRefreshToken(token: string): Promise<SessionPayload | null> {
    const data = await redisClient.get(this.buildKey(token));
    return data ? (JSON.parse(data) as SessionPayload) : null;
  }

  async revokeRefreshToken(token: string): Promise<void> {
    await redisClient.del(this.buildKey(token));
  }
}
