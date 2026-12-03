const configuredApiOrigin = process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "");

// NEXT_PUBLIC_* values are inlined at build time. A missing value would make
// server-side fetches hit localhost in a deployed app, so fail loudly instead.
if (process.env.NODE_ENV === "production" && !configuredApiOrigin) {
  throw new Error("NEXT_PUBLIC_API_URL must be set for production builds.");
}

const API_ORIGIN = configuredApiOrigin ?? "http://localhost:5000";

// In the browser, talk to the Next server itself (same origin) and let the
// rewrite in next.config.mjs forward to the API. Proxy/VPN browser extensions
// rewrite cross-origin API responses and corrupt the body; same-origin
// requests are not touched. Server-side calls go straight to the API origin.
const baseURL = typeof window === "undefined" ? API_ORIGIN : "/api/backend";

const SERVER_UNREACHABLE =
  "API সার্ভারের সাথে সংযোগ করা যায়নি। সার্ভার চালু আছে কিনা নিশ্চিত করুন।";

const INVALID_RESPONSE =
  "সার্ভার থেকে অবৈধ প্রতিক্রিয়া পাওয়া গেছে। আবার চেষ্টা করুন।";

// Some browser extensions (VPN/proxy/adware such as VeePN) rewrite the body of
// requests they tunnel through, injecting their own `chrome-extension://…`
// script even into JSON endpoints. That is not a server bug and no amount of
// retrying helps — the user has to disable the extension (or bypass localhost).
const INTERCEPTED_RESPONSE =
  "ব্রাউজার এক্সটেনশন (যেমন VPN) প্রতিক্রিয়াটি পরিবর্তন করছে। এক্সটেনশন বন্ধ বা localhost ব্যতিক্রমে যোগ করে আবার চেষ্টা করুন।";

// A proxy, an HTML error page, a truncated body or terminal/binary noise can
// all arrive here instead of JSON. Strip control characters so that garbage can
// never end up in a toast or in the console as an unreadable blob.
function describeBody(text, max = 160) {
  const cleaned = String(text ?? "")
    .replace(/[\u0000-\u001f\u007f-\u009f]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return cleaned.length > max ? `${cleaned.slice(0, max)}…` : cleaned;
}

// Read the body exactly once, then try to decode it. Returns the parsed payload
// (or null for an empty body) plus whether decoding failed, so the caller can
// decide what a non-JSON body means for that status code.
async function readBody(res) {
  let text = "";
  try {
    text = await res.text();
  } catch {
    text = "";
  }

  if (!text.trim()) return { payload: null, parseError: null, text };

  try {
    return { payload: JSON.parse(text), parseError: null, text };
  } catch (error) {
    return { payload: null, parseError: error, text };
  }
}

function looksIntercepted(text) {
  return /chrome-extension:\/\/|moz-extension:\/\/|safari-extension:\/\/|webcrx/i.test(
    String(text ?? "")
  );
}

function messageFromPayload(payload) {
  if (payload && typeof payload === "object" && typeof payload.message === "string") {
    return payload.message.trim() || null;
  }
  if (typeof payload === "string" && payload.trim()) return payload.trim();
  return null;
}

export async function apiFetch(path, options = {}) {
  const url = `${baseURL}${path}`;

  let res;
  try {
    res = await fetch(url, {
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      credentials: "include",
      ...options,
    });
  } catch (error) {
    // A rejected fetch (server down, wrong port, CORS, offline) otherwise
    // surfaces in the UI as a bare "Failed to fetch" with no clue why.
    console.error(`[api] request failed: ${url}`, error);
    throw new Error(SERVER_UNREACHABLE, { cause: error });
  }

  const { payload, parseError, text } = await readBody(res);

  if (!res.ok) {
    // Prefer the server's own (Bengali) message; fall back to the HTTP status.
    // Never leak raw HTML/binary into the message shown to the user.
    const message =
      messageFromPayload(payload) ||
      `API ${res.status}${res.statusText ? ` ${res.statusText}` : ""}`;
    // Expected 4xx JSON responses (401/403/404) carry a real message and need
    // no noise; a non-JSON body or a 5xx is worth surfacing for debugging.
    if (parseError || res.status >= 500) {
      const contentType = res.headers.get("content-type") || "unknown";
      console.error(
        `[api] ${res.status} from ${url} (${contentType})`,
        describeBody(text)
      );
    }
    const error = new Error(message);
    error.status = res.status;
    error.payload = payload;
    throw error;
  }

  // 2xx. An empty body (e.g. 204) is valid and yields null.
  if (!text.trim()) return null;

  if (parseError) {
    // The response claimed success but the body is not JSON — an HTML error
    // page, a PDF/binary blob, or a truncated stream. Fail with a friendly,
    // localized error instead of a raw `SyntaxError: Unexpected token …`.
    const contentType = res.headers.get("content-type") || "unknown";
    const intercepted = looksIntercepted(text);
    console.error(
      `[api] expected JSON from ${url} but got ${contentType}` +
        (intercepted ? " — body looks like a browser-extension injection" : ""),
      describeBody(text)
    );
    const error = new Error(intercepted ? INTERCEPTED_RESPONSE : INVALID_RESPONSE);
    error.status = res.status;
    error.contentType = contentType;
    error.intercepted = intercepted;
    error.preview = describeBody(text);
    throw error;
  }

  return payload;
}

export async function apiFetchAuthed(path, options = {}) {
  let token = null;
  try {
    const { authClient } = await import("@/lib/auth-client");
    const result = await authClient.token();
    // Better Auth client methods resolve to `{ data, error }`; tolerate a raw
    // payload too so an upgrade that flattens the response cannot silently
    // drop the token (which makes the server answer 401 Unauthorized).
    token = result?.data?.token ?? result?.token ?? null;
  } catch {
    token = null;
  }

  const headers = new Headers(options.headers);
  if (!headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (!headers.has("Accept")) {
    headers.set("Accept", "application/json");
  }
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  return apiFetch(path, { ...options, headers });
}
