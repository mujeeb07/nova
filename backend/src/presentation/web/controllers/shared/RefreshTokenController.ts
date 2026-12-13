import { Request, Response, NextFunction } from "express";
import { RefreshTokenUseCase } from "../../../../application/use_cases/shared/auth/RefreshTokenUseCase";
import { sendSuccess } from "../../../../utils/apiResponse";

export class RefreshTokenController {
  constructor(private readonly _refreshTokenUseCase: RefreshTokenUseCase) {}

  refresh = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const incomingToken = req.body?.refreshToken || req.cookies?.refreshToken;

      const tokens = await this._refreshTokenUseCase.execute(incomingToken);

      // Update HttpOnly cookie if you use cookies for refresh tokens
      res.cookie("refreshToken", tokens.refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        maxAge: 7 * 24 * 60 * 60 * 1000,
      });

      sendSuccess(res, tokens, "Token refreshed successfully");
    } catch (error) {
      next(error);
    }
  };
}
