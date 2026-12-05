import { apiConfig } from "./config"
import { ApiRequestError, type ApiEnvelope } from "./types/common"

type RequestOptions = Omit<RequestInit, "body"> & { body?: unknown; next?: NextFetchRequestConfig; retries?: number }

export function apiUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) return path
  const base = apiConfig.baseUrl.replace(/\/+$/, "")
  const normalized = path.startsWith("/") ? path : `/${path}`
  if (base.endsWith("/api") && (normalized === "/api" || normalized.startsWith("/api/"))) {
    return `${base}${normalized.slice(4)}`
  }
  return `${base}${normalized}`
}

export function apiFetch(path: string, init: RequestInit = {}): Promise<Response> {
  const isFormData = typeof FormData !== "undefined" && init.body instanceof FormData
  const headers = new Headers(init.headers)
  if (!headers.has("Accept")) {
    headers.set("Accept", "application/json")
  }
  if (init.body !== undefined && !isFormData && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json")
  }

  return fetch(apiUrl(path), {
    ...init,
    headers,
    credentials: init.credentials ?? "include",
  })
}

async function fetchWithTimeout(input: RequestInfo | URL, init: RequestInit, timeoutMs: number) {
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), timeoutMs)
  try { return await fetch(input, { ...init, credentials: init.credentials ?? "include", signal: controller.signal }) } finally { clearTimeout(timeout) }
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}, accessToken?: string): Promise<T> {
  const { body, retries = apiConfig.retries, headers, ...init } = options
  let lastError: unknown
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const response = await fetchWithTimeout(apiUrl(path), { ...init, headers: { Accept: "application/json", ...(body ? { "Content-Type": "application/json" } : {}), ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}), ...headers }, body: body === undefined ? undefined : JSON.stringify(body), next: options.next }, apiConfig.timeoutMs)
      if (!response.ok) {
        const errPayload = await response.json().catch(() => null) as ApiEnvelope<T> | null
        const error = errPayload?.error
        throw new ApiRequestError(response.status, error?.code ?? "REQUEST_FAILED", error?.message ?? "The request could not be completed", error?.fieldErrors)
      }
      const payload = await response.json().catch(() => null) as ApiEnvelope<T> | null
      if (!payload?.success) { const error = payload?.error; throw new ApiRequestError(response.status, error?.code ?? "REQUEST_FAILED", error?.message ?? "The request could not be completed", error?.fieldErrors) }
      return payload.data
    } catch (error) { lastError = error; if (attempt < retries && (error instanceof TypeError || error instanceof ApiRequestError && error.status >= 500)) await new Promise((resolve) => setTimeout(resolve, 250 * (attempt + 1))); else throw error }
  }
  throw lastError instanceof Error ? lastError : new Error("The request could not be completed")
}

type ServiceErrorEnvelope = ApiEnvelope<unknown> & { message?: string };

/**
 * Checks HTTP response status before parsing JSON and unwraps `ApiEnvelope<T>.data`.
 */
export async function parseApiEnvelope<T>(
  response: Response,
  fallbackMessage = "The request could not be completed",
  includeAuthHints = true,
): Promise<T> {
  if (!response.ok) {
    const errPayload = (await response.json().catch(() => null)) as ServiceErrorEnvelope | null;
    const authHint = includeAuthHints
      ? response.status === 401
        ? "Unauthorized: Please log in as an administrator"
        : response.status === 403
          ? "Forbidden: Administrator privileges required"
          : undefined
      : undefined;
    throw new Error(
      errPayload?.error?.message ??
        errPayload?.message ??
        authHint ??
        fallbackMessage,
    );
  }

  const payload = (await response.json().catch(() => null)) as ServiceErrorEnvelope | null;
  if (!payload?.success) {
    throw new Error(
      payload?.error?.message ?? payload?.message ?? fallbackMessage,
    );
  }
  return payload.data as T;
}
