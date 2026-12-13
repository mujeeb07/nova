import { Request, Response, NextFunction } from "express";
import { ITokenService, AccountRole } from "../../application/integrations/ITokenService";
import { ITokenBlacklistService } from "../../application/integrations/ITokenBlacklistService";
import { AppError } from "../../utils/errors/AppError";

export function authenticate(
    tokenService: ITokenService,
    blacklistService: ITokenBlacklistService,
    allowedRoles?: AccountRole[]
) {
    const allowed = allowedRoles?.map((r) => r.toLowerCase());

    return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const token = req.cookies?.accessToken;
            if (!token) throw new AppError("Not logged in", 401);

            let payload;
            try {
                payload = tokenService.verifyAccessToken(token);
            } catch {
                throw new AppError("Invalid or expired access token", 401);
            }

            if (await blacklistService.isBlacklisted(token)) {
                throw new AppError("Session expired, please login again", 401);
            }

            const normalizedRole = payload.role?.toLowerCase() as AccountRole;
            console.log("role:", JSON.stringify(payload.role), "allowed:", allowed);
            if (allowed && !allowed.includes(normalizedRole)) {
                throw new AppError("You don't have access to this resource", 403);
            }
            req.accountId = payload.accountId;
            req.role = normalizedRole;
            next();
        } catch (err) {
            next(err);
        }
    };
}