import { apiClient, AUTH_TOKEN_KEY } from "@/lib/api";
import { ApiError, LoginRequest, SignupRequest, User } from "@/types/api";
import createContextHook from "@nkzw/create-context-hook";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback, useMemo, useState } from "react";

interface AuthState {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (credentials: LoginRequest) => Promise<void>;
  signup: (credentials: SignupRequest) => Promise<void>;
  logout: () => Promise<void>;
  loginError: ApiError | null;
  signupError: ApiError | null;
}

export const [AuthProvider, useAuth] = createContextHook((): AuthState => {
  const queryClient = useQueryClient();
  const [user, setUser] = useState<User | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const { isLoading: isCheckingAuth } = useQuery({
    queryKey: ["auth", "me"],
    queryFn: async () => {
      const token = await AsyncStorage.getItem(AUTH_TOKEN_KEY);
      if (!token) {
        setIsAuthenticated(false);
        return null;
      }
      try {
        const userData = await apiClient.getCurrentUser();
        setUser(userData);
        setIsAuthenticated(true);
        return userData;
      } catch (error) {
        console.error("[Auth] Failed to fetch user:", error);
        setIsAuthenticated(false);
        await AsyncStorage.removeItem(AUTH_TOKEN_KEY);
        return null;
      }
    },
    retry: false,
    staleTime: 5 * 60 * 1000,
  });

  const loginMutation = useMutation({
    mutationFn: async (credentials: LoginRequest) => {
      const response = await apiClient.login(credentials);
      return response;
    },
    onSuccess: (data) => {
      console.log("[Auth] Login successful");
      setUser(data.user);
      setIsAuthenticated(true);
      queryClient.invalidateQueries({ queryKey: ["auth"] });
    },
    onError: (error: ApiError) => {
      console.error("[Auth] Login failed:", error.message);
    },
  });

  const signupMutation = useMutation({
    mutationFn: async (credentials: SignupRequest) => {
      const response = await apiClient.signup(credentials);
      return response;
    },
    onSuccess: (data) => {
      console.log("[Auth] Signup successful");
      setUser(data.user);
      setIsAuthenticated(true);
      queryClient.invalidateQueries({ queryKey: ["auth"] });
    },
    onError: (error: ApiError) => {
      console.error("[Auth] Signup failed:", error.message);
    },
  });

  const logout = useCallback(async () => {
    console.log("[Auth] Logging out");
    await apiClient.logout();
    setUser(null);
    setIsAuthenticated(false);
    queryClient.clear();
  }, [queryClient]);

  const { mutateAsync: loginMutateAsync } = loginMutation;
  const { mutateAsync: signupMutateAsync } = signupMutation;

  const login = useCallback(async (credentials: LoginRequest) => {
    await loginMutateAsync(credentials);
  }, [loginMutateAsync]);

  const signup = useCallback(async (credentials: SignupRequest) => {
    await signupMutateAsync(credentials);
  }, [signupMutateAsync]);

  return useMemo(() => ({
    user,
    isLoading: isCheckingAuth || loginMutation.isPending || signupMutation.isPending,
    isAuthenticated,
    login,
    signup,
    logout,
    loginError: loginMutation.error as ApiError | null,
    signupError: signupMutation.error as ApiError | null,
  }), [user, isCheckingAuth, isAuthenticated, login, signup, logout, loginMutation.isPending, loginMutation.error, signupMutation.isPending, signupMutation.error]);
});
