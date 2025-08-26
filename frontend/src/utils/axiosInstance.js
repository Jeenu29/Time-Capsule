// src/utils/axiosInstance.js
import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:8001", // adjust based on your backend
});

api.interceptors.request.use(async (config) => {
  const access = localStorage.getItem("access");
  const refresh = localStorage.getItem("refresh");

  if (access) {
    const tokenPayload = JSON.parse(atob(access.split(".")[1]));
    const isExpired = tokenPayload.exp * 1000 < Date.now();

    if (isExpired && refresh) {
      try {
        const res = await axios.post(
          "http://localhost:8001/auth/token/refresh/",
          {
            refresh: refresh,
          }
        );
        localStorage.setItem("access", res.data.access);
        config.headers["Authorization"] = "Bearer " + res.data.access;
      } catch (err) {
        console.log("Refresh token invalid. Logging out.");
        localStorage.removeItem("access");
        localStorage.removeItem("refresh");
        window.location.href = "/login"; // force redirect
      }
    } else {
      config.headers["Authorization"] = "Bearer " + access;
    }
  }

  return config;
});

export default api;
