export async function uploadAttachment(file) {
  const token =
    localStorage.getItem("token") ||
    localStorage.getItem("idToken") ||
    sessionStorage.getItem("token") ||
    sessionStorage.getItem("idToken");
 
  const form = new FormData();
  form.append("file", file);
 
  const res = await fetch("http://localhost:8000/api/uploads", {
    method: "POST",
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: form,
  });
 
  const data = await res.json().catch(() => null);
 
  if (!res.ok) {
    throw new Error(data?.detail || data?.message || "Upload failed");
  }
 
  return data; // { ok, name, mimeType, size, url }
}