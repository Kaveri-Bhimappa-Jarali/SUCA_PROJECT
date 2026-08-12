import axios from "axios";
 
export const api = axios.create({
  baseURL: "http://localhost:8000/api/teacher",  // backend URL
});
// src/lib/api.js
// import axios from "axios";

// const api = axios.create({
//   baseURL: "http://localhost:8000/api",
// });

// // Call this whenever auth state changes
// export async function attachAuth(user) {
//   if (!user) {
//     delete api.defaults.headers.common.Authorization;
//     return;
//   }
//   const token = await user.getIdToken(true); // force refresh to be safe
//   api.defaults.headers.common.Authorization = `Bearer ${token}`;
// }

// export default api;
