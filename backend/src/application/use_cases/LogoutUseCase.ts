import { ISessionStore } from "../interfaces/ISessionStore";

export class LogoutUseCase {
    constructor(private readonly _sessionStore: ISessionStore) {};

    async execute(refreshToken: string): Promise<void> {
        if(!refreshToken) return;
        await this._sessionStore.revokeRefreshToken(refreshToken);
    }
}