import { api } from "../lib/api";

function buildQuery(params = {}) {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "") return;
    qs.append(key, value);
  });
  const str = qs.toString();
  return str ? `?${str}` : "";
}

export function listTeacherMessages(params = {}) {
  return api.get(`/diary/messages/teacher${buildQuery(params)}`);
}

export function listStudentMessages(params = {}) {
  return api.get(`/diary/messages/me${buildQuery(params)}`);
}

export function listAdminMessages(params = {}) {
  return api.get(`/admin/diary/messages${buildQuery(params)}`);
}

export function sendTeacherMessage(payload) {
  return api.post("/diary/messages/teacher", payload);
}

export function sendStudentMessage(payload) {
  return api.post("/diary/messages/student", payload);
}

export function getStudentTeacherLookup() {
  return api.get("/diary/messages/teacher-lookup");
}

export function acknowledgeMessage(messageId) {
  return api.post(`/diary/messages/${messageId}/ack`, {});
}
