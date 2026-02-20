import axios from "axios";
import { store } from "@/store";
import { logout, refreshAccessToken } from "@/store/slices/authSlice";

const API_BASE_URL = import.meta.env.VITE_API_URL || "https://intelgrid.ai/api";

export const axiosClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
});

axiosClient.interceptors.request.use((config) => {
  const access_token = localStorage.getItem("access_token");
  if (access_token && !config.url?.toLowerCase().includes("/login")) {
    config.headers.Authorization = `Bearer ${access_token}`;
  }
  return config;
});

import { QueuedRequest } from "@/types/api.types";

let isRefreshing = false;
let failedQueue: QueuedRequest[] = [];

console.log("[AxiosClient] Initialized with base URL:", API_BASE_URL);

const processQueue = (error: Error | null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve();
    }
  });

  failedQueue = [];
};

axiosClient.interceptors.response.use(
  (res) => res,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      if (
        originalRequest.url?.includes("/login") ||
        originalRequest.url?.includes("/logout") ||
        originalRequest.url?.includes("/refresh")
      ) {
        return Promise.reject(error);
      }

      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then(() => axiosClient(originalRequest))
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        await store.dispatch(refreshAccessToken()).unwrap();

        try {
          processQueue(null);
        } catch (queueError) {
          console.error(
            "[AxiosClient] Error processing failed queue:",
            queueError,
          );
        }

        return axiosClient(originalRequest);
      } catch (refreshError) {
        const error =
          refreshError instanceof Error
            ? refreshError
            : new Error("Token refresh failed");
        try {
          processQueue(error);
        } catch (queueError) {
          console.error(
            "[AxiosClient] Error processing failed queue:",
            queueError,
          );
        }

        store.dispatch(logout());
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  },
);
