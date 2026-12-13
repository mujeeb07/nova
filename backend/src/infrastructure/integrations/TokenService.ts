import jwt, { SignOptions } from "jsonwebtoken";
import { ITokenService, ITokenPayload } from "../../application/integrations/ITokenService";
import {
    JWT_ACCESS_SECRET,
    JWT_REFRESH_SECRET,
    JWT_ACCESS_EXPIRY,
    JWT_REFRESH_EXPIRY,
} from "../../config/jwt_config";
import { AppError } from "../../utils/errors/AppError";

export class TokenService implements ITokenService {
    signAccessToken(payload: ITokenPayload): string {
        const options: SignOptions = { expiresIn: JWT_ACCESS_EXPIRY };
        return jwt.sign(payload, JWT_ACCESS_SECRET, options);
    }

    signRefreshToken(payload: ITokenPayload): string {
        const options: SignOptions = { expiresIn: JWT_REFRESH_EXPIRY };
        return jwt.sign(payload, JWT_REFRESH_SECRET, options);
    }

    verifyAccessToken(token: string): ITokenPayload {
        try {
            return jwt.verify(token, JWT_ACCESS_SECRET) as ITokenPayload;
        } catch {
            throw new AppError("Invalid or expired access token.", 401);
        }
    }

    verifyRefreshToken(token: string): ITokenPayload {
        try {
            return jwt.verify(token, JWT_REFRESH_SECRET) as ITokenPayload;
        } catch {
            throw new AppError("Invalid or expired refresh token.", 401);
        }
    }
}