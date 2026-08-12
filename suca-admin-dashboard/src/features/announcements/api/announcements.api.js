// import { apiGet, apiPost, apiDelete } from "../../../lib/api";
 
// // ✅ backend requires limit <= 100
// export function listAnnouncements({ limit = 100, skip = 0 } = {}) {
//   const safeLimit = Math.min(Number(limit) || 100, 100);
//   return apiGet(`/announcements?limit=${safeLimit}&skip=${skip}`);
// }
 
// export function getAnnouncement(idOrAnnouncementId) {
//   return apiGet(`/announcements/${encodeURIComponent(idOrAnnouncementId)}`);
// }
 
// export function createAnnouncement(payload) {
//   return apiPost(`/announcements`, payload);
// }
 
// export function deleteAnnouncement(idOrAnnouncementId) {
//   return apiDelete(`/announcements/${encodeURIComponent(idOrAnnouncementId)}`);
// }
 import { apiGet, apiPost, apiDelete } from "../../../lib/api";

// ✅ backend requires limit <= 100
export function listAnnouncements({ limit = 100, skip = 0 } = {}) {
  const safeLimit = Math.min(Number(limit) || 100, 100);
  return apiGet(`/announcements?limit=${safeLimit}&skip=${skip}`);
}

export function getAnnouncement(idOrAnnouncementId) {
  return apiGet(`/announcements/${encodeURIComponent(idOrAnnouncementId)}`);
}

export function createAnnouncement(payload) {
  return apiPost(`/announcements`, payload);
}

// ✅ ADD THIS
export function publishAnnouncement(idOrAnnouncementId) {
  return apiPost(`/announcements/${encodeURIComponent(idOrAnnouncementId)}/publish`, {});
}

export function deleteAnnouncement(idOrAnnouncementId) {
  return apiDelete(`/announcements/${encodeURIComponent(idOrAnnouncementId)}`);
}
