import type { IUserRepository } from "../../../../domain/repositories/users/IUserRepository";
import type { IUserLoginUseCase } from "../../../interfaces/users/IUserUseCase";
import type { IPasswordService } from "../../../integrations/IPasswordService";
import type { ITokenService, ITokenPayload } from "../../../integrations/ITokenService";
import type { ISessionStore } from "../../../interfaces/ISessionStore";
import type { UserLoginInputDTO, UserLoginOutputDTO } from "../../../dtos/users/user.dto";
import { AppError } from "../../../../utils/errors/AppError";


export class LoginUserUseCase implements IUserLoginUseCase {
    private readonly REFRESH_TOKEN_TTL = 7 * 24 * 60 * 60; // 7 days.

    constructor(
        private readonly _userRepository: IUserRepository,
        private readonly _passwordService: IPasswordService,
        private readonly _tokenService: ITokenService,
        private readonly _sessionStore: ISessionStore,
    ) {}

    async execute(input: UserLoginInputDTO): Promise<UserLoginOutputDTO> {
        const user = await this._userRepository.findByEmail(input.email.toLowerCase().trim());

        if (!user || !user.passwordHash) throw new AppError("Invalid email or password", 401);

        const isMatch = await this._passwordService.compare(input.password, user.passwordHash);
        if (!isMatch) throw new AppError("Invalid email or password", 401);

        if (!user.status) throw new AppError("Your account has been blocked. Contact support", 403);

        const payload: ITokenPayload = { accountId: user.id, role: "user" };
        const accessToken = this._tokenService.signAccessToken(payload);
        const refreshToken = this._tokenService.signRefreshToken(payload);

        // Save refresh token to Redis
        await this._sessionStore.saveRefreshToken(refreshToken, payload, this.REFRESH_TOKEN_TTL);

        return {
            accessToken,
            refreshToken,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                profileImage: user.profileImage,
                walletBalance: user.walletBalance,
                notifications: user.notifications,
                addresses: user.addresses,
                status: user.status,
            },
        };
    }
}
