import { RedisClientType } from "redis";
import jwt from "jsonwebtoken";
import { ITokenBlacklistService } from "../../application/integrations/ITokenBlacklistService";

export class TokenBlacklistService implements ITokenBlacklistService {
    constructor(private _redis: RedisClientType) {}

    async blacklist(token: string): Promise<void> {
        const payload = jwt.decode(token) as { exp?: number } | null;
        if (!payload?.exp) return;

        const ttl = payload.exp - Math.floor(Date.now() / 1000);
        if (ttl > 0) {
            await this._redis.set(`blacklist:${token}`, "1", { EX: ttl });
        }
    }

    async isBlacklisted(token: string): Promise<boolean> {
        return (await this._redis.exists(`blacklist:${token}`)) === 1;
    }
}