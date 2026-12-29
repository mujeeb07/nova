import apiClient from "../../../lib/apiClient";

export function createAuthApi(basePath: string) {
    return {
        login: (data: { email: string; password: string }) =>
            apiClient.post(`${basePath}/login`, data).then((res) => res.data),

        logout: (refreshToken?: string) =>
            apiClient.post(`${basePath}/logout`, refreshToken ? { refreshToken } : {}).then((res) => res.data),

        refreshToken: (refreshToken?: string) => 
            apiClient.post(`${basePath}/refresh-token`, refreshToken ? { refreshToken } : {}).then((res) => res.data),

        googleLogin:(data: { googleAccessToken: string }) => 
            apiClient.post(`${basePath}/google`, data).then((res) => res.data),

        register: (data: Record<string, string>) =>
            apiClient.post(`${basePath}/register`, data).then((res) => res.data),

        verifyOtp: (data: { email: string; otp: string }) =>
            apiClient.post(`${basePath}/verify-otp`, data).then((res) => res.data),

        forgotPassword: (data: { email: string }) =>
            apiClient.post(`${basePath}/forgot-password`, data).then((res) => res.data),

        verifyForgotOtp: (data: { email: string; otp: string }) =>
            apiClient.post(`${basePath}/forgot-password/verify`, data).then((res) => res.data),

        createNewPassword: (data: { email: string; resetToken: string; newPassword: string; confirmPassword: string }) =>
            apiClient.post(`${basePath}/forgot-password/create`, data).then((res) => res.data),
        
        resendOtp: (data: { email: string }) =>
            apiClient.post(`${basePath}/resend-otp`, data).then((res) => res.data ?? res),

        resendForgotOtp: (data: { email: string }) =>
            apiClient.post(`${basePath}/forgot-password/resend`, data).then((res) => res.data ?? res),
    };
}