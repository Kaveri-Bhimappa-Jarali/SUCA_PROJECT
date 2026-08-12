// src/lib/api.js
 
const API_URL =
  (typeof import.meta !== "undefined" &&
    import.meta.env &&
    import.meta.env.VITE_API_URL) ||
  (typeof process !== "undefined" &&
    process.env &&
    process.env.REACT_APP_API_URL) ||
  "http://localhost:8000/api";
 
// -------- Token helper ----------
function getToken() {
  const dashboard = (localStorage.getItem("dashboard") || "").toLowerCase();
  const isAdminDashboard = dashboard === "admin" || dashboard === "administrator";

  // If we're on an admin dashboard, prefer the admin JWT and avoid accidentally
  // sending a Firebase ID token to JWT-protected endpoints.
  if (isAdminDashboard) {
    const adminToken = localStorage.getItem("admin_access_token") || sessionStorage.getItem("admin_access_token");
    if (adminToken) return adminToken;
  }

  const direct =
    localStorage.getItem("admin_access_token") ||
    localStorage.getItem("token") ||
    localStorage.getItem("idToken") ||
    sessionStorage.getItem("admin_access_token") ||
    sessionStorage.getItem("token") ||
    sessionStorage.getItem("idToken");
 
  if (direct) return direct;
 
  const tryJsonKeys = ["sb-lalafkinnqrnzgudxrk-auth-token", "auth"];
 
  for (const k of tryJsonKeys) {
    const raw = localStorage.getItem(k) || sessionStorage.getItem(k);
    if (!raw) continue;
    try {
      const obj = JSON.parse(raw);
      if (obj?.access_token) return obj.access_token;
      if (obj?.token) return obj.token;
      if (obj?.idToken) return obj.idToken;
    } catch (_) {}
  }
 
  return null;
}
 
function normalizeError(data, res) {
  // FastAPI often: {detail: "..."} or detail can be array
  if (!data) return `${res.status} ${res.statusText}`;
 
  if (typeof data === "string") return data;
 
  if (data.detail) {
    if (typeof data.detail === "string") return data.detail;
    if (Array.isArray(data.detail)) {
      // join validation errors
      return data.detail
        .map((d) => d?.msg || d?.message || JSON.stringify(d))
        .join(", ");
    }
    return JSON.stringify(data.detail);
  }
 
  if (data.message) return data.message;
 
  // fallback
  try {
    return JSON.stringify(data);
  } catch {
    return `${res.status} ${res.statusText}`;
  }
}
 
// -------- Core request ----------
async function request(path, { method = "GET", body, headers } = {}) {
  const token = getToken();

  const h = new Headers(headers || {});
  const isFormData = typeof FormData !== "undefined" && body instanceof FormData;
  if (!h.has("Content-Type") && body !== undefined && !isFormData) {
    h.set("Content-Type", "application/json");
  }
  if (token) {
    h.set("Authorization", `Bearer ${token}`);
  }

  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers: h,
    body: body === undefined ? undefined : isFormData ? body : JSON.stringify(body),
  });
 
  let data;
  const ct = res.headers.get("content-type") || "";
  if (ct.includes("application/json")) {
    data = await res.json().catch(() => null);
  } else {
    data = await res.text().catch(() => "");
  }
 
  if (!res.ok) {
    const msg = normalizeError(data, res);
 
    // optional: auto-clear token on 401 so user logs in again
    if (res.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("idToken");
      sessionStorage.removeItem("token");
      sessionStorage.removeItem("idToken");
    }
 
    throw new Error(msg);
  }
 
  return data;
}
 
// -------- Function-style exports (your components import these) ----------
export const apiGet = (path) => request(path);
export const apiPost = (path, body) => request(path, { method: "POST", body });
export const apiPut = (path, body) => request(path, { method: "PUT", body });
export const apiPatch = (path, body) => request(path, { method: "PATCH", body });
export const apiDelete = (path) => request(path, { method: "DELETE" });
 
// -------- Object-style exports (api.get / api.post / ...) ----------
const api = {
  get: apiGet,
  post: apiPost,
  put: apiPut,
  patch: apiPatch,
  delete: apiDelete,
  request,
};
 
// ✅ this fixes your compilation error: "api is not exported"
export { api };
 
// ✅ default export too (some places may import default)
export default api;
