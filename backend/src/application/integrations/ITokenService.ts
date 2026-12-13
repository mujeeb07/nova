export type AccountRole = "vendor" | "user" | "admin" | "delivery_partner";

export interface ITokenPayload {
    accountId: string;
    role: string;
}

export interface ITokenService {
    signAccessToken(payload: ITokenPayload): string;
    signRefreshToken(payload: ITokenPayload): string;
    verifyAccessToken(token: string): ITokenPayload;
    verifyRefreshToken(token: string): ITokenPayload;
}