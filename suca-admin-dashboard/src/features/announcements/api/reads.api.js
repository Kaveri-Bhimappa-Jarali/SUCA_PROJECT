import { apiGet, apiPost } from "../../../lib/api";
 
export function markAnnouncementRead(announcementId, deviceInfo = null) {
  return apiPost(`/announcement-reads/${encodeURIComponent(announcementId)}/read`, {
    deviceInfo,
  });
}
 
export function listAnnouncementReads(announcementId, { limit = 200, skip = 0 } = {}) {
  return apiGet(
    `/announcement-reads?announcementId=${encodeURIComponent(announcementId)}&limit=${limit}&skip=${skip}`
  );
}
 