/**
 * In-memory JWT holder for the Express booking API.
 *
 * The token is kept ONLY in this module variable. It is never written to
 * localStorage / sessionStorage, so a page reload throws it away and the
 * helper simply asks Better Auth for a fresh one using the session cookie.
 */

import { authClient } from "./auth-client";

let token: string | null = null;

/** Read the token currently held in memory. */
export function getJwt(): string | null {
  return token;
}

/** Replace the in-memory token (used after sign-in and when a session ends). */
export function setJwt(value: string | null): void {
  token = value;
}

/**
 * End the Better Auth session and drop the in-memory JWT.
 *
 * `authClient.signOut()` POSTs /api/auth/sign-out, which deletes the session
 * and clears the session cookie. Returns `true` only when the server confirmed
 * the sign-out, so the caller can tell the user when it failed. The JWT is
 * cleared in `finally` so a failed call can never leave a usable token behind.
 * Nothing is written to localStorage / sessionStorage.
 */
export async function signOut(): Promise<boolean> {
  try {
    const result = await authClient.signOut();
    return !result.error;
  } catch {
    return false;
  } finally {
    token = null;
  }
}

/**
 * Get a JWT from Better Auth.
 *
 * In better-auth 1.7.30, `jwtClient()` only registers the `jwks` action.
 * Calling `authClient.getToken()` sends a request to `/api/auth/get-token`,
 * which does not exist. The JWT plugin's real endpoint is GET /api/auth/token,
 * so we call it through the auth client's own fetch (`$fetch`), which keeps the
 * configured baseURL and sends the session cookie (credentials: "include").
 */
export async function fetchJwt(forceRefresh = false): Promise<string | null> {
  if (token && !forceRefresh) return token;

  try {
    const result = await authClient.$fetch<{ token: string }>("/token", {
      method: "GET",
    });

    if (result.error || typeof result.data?.token !== "string" || result.data.token.length === 0) {
      token = null;
      return null;
    }

    token = result.data.token;
    return token;
  } catch {
    token = null;
    return null;
  }
}
