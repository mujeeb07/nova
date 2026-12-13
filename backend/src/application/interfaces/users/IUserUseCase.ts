import { IUser } from "../../../domain/entities/users/IUser";
import {
    UserRegisterInputDTO,
    UserVerifyOtpInputDTO, 
    UserLoginInputDTO, 
    UserLoginOutputDTO, 
    UserForgotPasswordInpnutDTO,
    UserResetPasswordInputDTO,
    UserResendOtpInputDTO,
    UserLogoutInputDTO
 } from "../../dtos/users/user.dto";
import { IUseCase } from "../IUseCase";


// auth
export type IUserRegisterUseCase = IUseCase<UserRegisterInputDTO, void>;
export type IUserVerifyOtpUseCase = IUseCase<UserVerifyOtpInputDTO, void>;
export type IUserLoginUseCase = IUseCase<UserLoginInputDTO, UserLoginOutputDTO>;
export type IUserLogoutUseCase = IUseCase<UserLogoutInputDTO, boolean>;
export type IUserForgotPasswordUseCase = IUseCase<UserForgotPasswordInpnutDTO, void>;
export type IUserResetPasswordUseCase = IUseCase<UserResetPasswordInputDTO, void>;
export type IUserResendOtpInputUseCase = IUseCase<UserResendOtpInputDTO, void>;
export type IUserRefreshTokenUseCase = IUseCase< string, string>;
export type IUserGoogleAuthUseCase = IUseCase<string, UserLoginOutputDTO>;

// profile.
export type IGetUserProfileUseCase = IUseCase<string, IUser>;