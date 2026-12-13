// src/application/use_cases/shared/auth/RefreshTokenUseCase.ts
import type { ITokenService } from "../../../integrations/ITokenService";
import type { ISessionStore } from "../../../interfaces/ISessionStore";
import { AppError } from "../../../../utils/errors/AppError";

export interface RefreshTokenOutputDTO {
  accessToken: string;
  refreshToken: string;
}

export class RefreshTokenUseCase {
  private readonly REFRESH_TOKEN_TTL = 7 * 24 * 60 * 60; // 7 days in seconds.

  constructor(
    private readonly _tokenService: ITokenService,
    private readonly _sessionStore: ISessionStore
  ) {}

  async execute(oldRefreshToken: string): Promise<RefreshTokenOutputDTO> {
    if (!oldRefreshToken) {
      throw new AppError("Refresh token is required", 401);
    }

    // 1. Verify JWT signature & expiration
    const decoded = this._tokenService.verifyRefreshToken(oldRefreshToken);
    if (!decoded) {
      throw new AppError("Invalid or expired refresh token", 401);
    }

    // 2. Check if the session still exists in Redis (fails if user logged out)
    const activeSession = await this._sessionStore.getRefreshToken(oldRefreshToken);
    if (!activeSession) {
      throw new AppError("Session revoked or expired. Please login again.", 401);
    }

    // 3. Rotate tokens (revoke old token, issue & store new pair)
    await this._sessionStore.revokeRefreshToken(oldRefreshToken);

    const payload = { accountId: activeSession.accountId, role: activeSession.role };
    const newAccessToken = this._tokenService.signAccessToken(payload);
    const newRefreshToken = this._tokenService.signRefreshToken(payload);

    await this._sessionStore.saveRefreshToken(
      newRefreshToken,
      payload,
      this.REFRESH_TOKEN_TTL
    );

    return {
      accessToken: newAccessToken,
      refreshToken: newRefreshToken,
    };
  }
}
