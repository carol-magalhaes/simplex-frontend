const DEFAULT_API_BASE_URL = "https://clarisa-robustious-unnumerously.ngrok-free.dev";

export const getApiBaseUrl = () => {
  const configuredUrl = import.meta.env.VITE_API_BASE_URL as string | undefined;
  return (configuredUrl?.trim() || DEFAULT_API_BASE_URL).replace(/\/$/, "");
};

const extractErrorMessage = (payload: unknown, fallback: string) => {
  if (payload && typeof payload === "object") {
    const data = payload as Record<string, unknown>;
    if (typeof data.error === "string") return data.error;
    if (typeof data.message === "string") return data.message;
    if (Array.isArray(data.errors) && data.errors.length > 0) {
      const firstError = data.errors[0];
      if (firstError && typeof firstError === "object" && "message" in firstError) {
        const message = (firstError as { message?: unknown }).message;
        if (typeof message === "string") return message;
      }
    }
  }
  return fallback;
};

export async function requestJson<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  headers.set("Accept", "application/json");

  if (options.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`${getApiBaseUrl()}${path}`, {
    ...options,
    headers,
  });

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    throw new Error(extractErrorMessage(payload, `Erro HTTP ${response.status}`));
  }

  return payload as T;
}
