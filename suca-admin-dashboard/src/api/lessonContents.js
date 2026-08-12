import { apiDelete, apiGet, apiPatch, apiPost } from "../lib/api";

export function listLessonContents({ page = 1, limit = 20, class: className, subject } = {}) {
  const params = new URLSearchParams();
  params.set("page", String(page));
  params.set("limit", String(limit));
  if (className) params.set("class", className);
  if (subject) params.set("subject", subject);
  const qs = params.toString();
  return apiGet(`/lesson-contents${qs ? `?${qs}` : ""}`);
}

export function getLessonContent(contentId) {
  return apiGet(`/lesson-contents/${encodeURIComponent(contentId)}`);
}

export function createLessonContent(payload) {
  return apiPost("/lesson-contents", payload);
}

export function updateLessonContent(contentId, payload) {
  return apiPatch(`/lesson-contents/${encodeURIComponent(contentId)}`, payload);
}

export function deleteLessonContent(contentId) {
  return apiDelete(`/lesson-contents/${encodeURIComponent(contentId)}`);
}

export function setLessonStatus(contentId, status) {
  return apiPost(`/lesson-contents/${encodeURIComponent(contentId)}/status`, { status });
}
