import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../../../store/authStore";
import { roleConfigs, type Role  } from "../../../config/roleConfig";
import { createAuthApi } from "../api/authApi";


export function useLogout() {
    const session = useAuthStore((s) => s.session);
    const clearSession = useAuthStore((s) => s.clearSession);
    const queryClient = useQueryClient();
    const navigate = useNavigate();

        return useMutation({
        mutationFn: async (overrideRole?: Role) => {
            const activeRole = overrideRole ?? session?.role ?? "user";
            const { apiBasePath } = roleConfigs[activeRole];
            const authApi = createAuthApi(apiBasePath);

            // Include stored refreshToken if your app uses localStorage instead of HttpOnly cookies
            const storedRefreshToken = localStorage.getItem("refreshToken") ?? undefined;

            return authApi.logout(storedRefreshToken);
        },
        onSettled: (_data, _error, overrideRole) => {
            const activeRole = overrideRole ?? session?.role ?? "user";
            const { afterLogoutRedirect } = roleConfigs[activeRole];

            // 1. Clear tokens if stored in localStorage
            localStorage.removeItem("accessToken");
            localStorage.removeItem("refreshToken");

            // 2. Clear Zustand session & React Query cache
            clearSession();
            queryClient.clear();

            // 3. Redirect using your exact roleConfig redirect path
            navigate(afterLogoutRedirect, { replace: true });
        },
    });
}