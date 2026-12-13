import { Request, Response, NextFunction } from "express";
import { LogoutUseCase } from "../../../../application/use_cases/LogoutUseCase";
import { sendSuccess } from "../../../../utils/apiResponse";

export class LogoutController {
  constructor(private readonly _logoutUseCase: LogoutUseCase) {}

  logout = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const refreshToken = req.cookies?.refreshToken || req.body?.refreshToken;

      await this._logoutUseCase.execute(refreshToken);

      res.clearCookie("refreshToken", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
      });

      sendSuccess(res, null, "Logged out successfully");
    } catch (error) {
      next(error);
    }
  };
}
