const API_BASE =
  (typeof import.meta !== "undefined" && import.meta.env && import.meta.env.VITE_API_URL) ||
  process.env.REACT_APP_API_URL ||
  "http://localhost:8000/api";

function getToken() {
  const dashboard = (localStorage.getItem("dashboard") || "").toLowerCase();
  const isAdminDashboard = dashboard === "admin" || dashboard === "administrator";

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

function getUploadUrl() {
  const base = String(API_BASE || "").replace(/\/+$/, "");
  if (base.endsWith("/api")) {
    return `${base}/uploads`;
  }
  return `${base}/api/uploads`;
}

function normalizeError(data, res) {
  if (!data) return `HTTP ${res.status}`;
  if (typeof data === "string") return data;
  if (data.detail) {
    if (typeof data.detail === "string") return data.detail;
    if (Array.isArray(data.detail)) {
      return data.detail.map((d) => d?.msg || d?.message || JSON.stringify(d)).join(", ");
    }
    return JSON.stringify(data.detail);
  }
  if (data.message) return data.message;
  try {
    return JSON.stringify(data);
  } catch {
    return `HTTP ${res.status}`;
  }
}

export async function uploadFile(file) {
  const formData = new FormData();
  formData.append("file", file);

  const headers = {};
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(getUploadUrl(), {
    method: "POST",
    headers,
    body: formData,
  });

  let data = null;
  const ct = res.headers.get("content-type") || "";
  if (ct.includes("application/json")) {
    data = await res.json().catch(() => null);
  } else {
    data = await res.text().catch(() => "");
  }

  if (!res.ok) {
    throw new Error(normalizeError(data, res));
  }

  if (typeof data === "string" && data) return data;
  const url = data?.url || data?.fileUrl || data?.filename || data?.file || data?.path;
  if (url) return url;

  throw new Error("Upload succeeded but no file URL was returned.");
}
