import { TokenService } from "../../infrastructure/integrations/TokenService";
import { authenticate } from "./authenticate";
import { TokenBlacklistService } from "../../infrastructure/integrations/RedisTokenBlacklistService";
import { redisClient } from "../../infrastructure/db/config/redis_config";
import { AccountRole } from "../../application/integrations/ITokenService";

export const tokenService = new TokenService();
export const blacklistService = new TokenBlacklistService(redisClient);

export const auth = (roles?: AccountRole[]) => authenticate(tokenService, blacklistService, roles);