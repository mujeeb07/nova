import type { IUserRepository } from "../../../../domain/repositories/users/IUserRepository";
import { AppError } from "../../../../utils/errors/AppError";
import type { IGoogleAuthService } from "../../../integrations/IGoogleAuthService";
import type { ITokenPayload, ITokenService } from "../../../integrations/ITokenService";
import type { ISessionStore } from "../../../interfaces/ISessionStore";

export class UserGoogleLoginUseCase {
    private readonly REFRESH_TOKEN_TTL = 7 * 24 * 60 * 60; // 7 days

    constructor(
        private readonly _userRepository: IUserRepository,
        private readonly _googleAuth: IGoogleAuthService,
        private readonly _tokenService: ITokenService,
        private readonly _sessionStore: ISessionStore,
    ) {}

    async execute(googleAccessToken: string) {
        const profile = await this._googleAuth.verifyAccessToken(googleAccessToken);

        let user = await this._userRepository.findByEmail(profile.email);

        if (!user) {
            user = await this._userRepository.create({
                name: profile.name,
                email: profile.email,
                googleId: profile.googleId,
                profileImage: profile.picture ?? "",
                isVerified: true,
            });
        } else {
            if (user.googleId && user.googleId !== profile.googleId) {
                throw new AppError("This email is linked to a different Google account", 400);
            }
            if (!user.googleId || !user.isVerified) {
                user = await this._userRepository.update(user.id, {
                    googleId: profile.googleId,
                    isVerified: true,
                }) as typeof user;
            }
        }

        if (!user.status) throw new AppError("Your account has been blocked", 400);

        const payload: ITokenPayload = { accountId: user.id, role: "user" };
        const accessToken = this._tokenService.signAccessToken(payload);
        const refreshToken = this._tokenService.signRefreshToken(payload);

        // Save refresh token to Redis
        await this._sessionStore.saveRefreshToken(refreshToken, payload, this.REFRESH_TOKEN_TTL);

        return {
            user: { id: user.id, name: user.name, email: user.email },
            accessToken,
            refreshToken,
        };
    }
}
