import { requestJson } from "./api";

export type AuthUser = {
  id: number;
  fullName: string | null;
  email: string;
  initials?: string;
};

export type AuthSession = {
  user: AuthUser;
  token: string;
};

type AuthResponse = {
  data: AuthSession;
};

const AUTH_STORAGE_KEY = "quinta-feira.auth";

export async function loginWithBackend(email: string, password: string) {
  const response = await requestJson<AuthResponse>("/api/v1/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
  return response.data;
}

export async function registerWithBackend(input: {
  fullName: string;
  email: string;
  password: string;
  passwordConfirmation: string;
}) {
  const response = await requestJson<AuthResponse>("/api/v1/auth/signup", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return response.data;
}

export function saveAuthSession(session: AuthSession) {
  localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session));
}

export function clearAuthSession() {
  localStorage.removeItem(AUTH_STORAGE_KEY);
}
