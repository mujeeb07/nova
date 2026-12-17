export interface AdminDTO {
    id: string;
    email: string;
}

export interface AdminLoginInputDTO {
    email: string;
    password: string;
}

export interface AdminLoginOutputDTO {
    accessToken: string;
    refreshToken: string;
    admin: AdminDTO;
}

export interface AdminForgotPasswordInputDTO {
    email: string;
}

export interface AdminLgoutInputDTO {
    accessToken?: string;
    refreshToken?: string;
}