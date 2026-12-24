import axios from "axios";
import { refreshTokenUrl } from "@/features/services/auth.service";



const instance = axios.create({
    baseURL: "http://localhost:5000/api/v1",
    //headers: {
      //  "Content-Type": "application/json",
    //},
    withCredentials: true,
});

let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
    console.log("Processing failed request queue:", failedQueue.length);

    failedQueue.forEach((prom) => {
        if (error) {
            prom.reject(error);
        } else {
            prom.resolve(token);
        }
    });

    failedQueue = [];
};

instance.interceptors.response.use(
    (response) => {
        console.log("Axios Response Success:", response.config.url);
        return response;
    },

    async (error) => {
        const originalRequest = error.config;

        console.log("Axios Response Error:", error.response?.status);
        console.log("Failed API:", originalRequest?.url);

        if (error.response?.status === 401) {
            console.log("Access token expired - 401 received");
        }

        if (
            error.response?.status !== 401 ||
            !originalRequest ||
            originalRequest._retry ||
            originalRequest.url?.includes("/users/refresh")
        ) {
            console.log("Refresh skipped");
            return Promise.reject(error);
        }

        if (isRefreshing) {
            console.log("Refresh already running - Request queued");

            return new Promise((resolve, reject) => {
                failedQueue.push({ resolve, reject });
            }).then(() => instance(originalRequest));
        }

        originalRequest._retry = true;
        isRefreshing = true;

        try {
            console.log("Refresh API calling...");

            await refreshTokenUrl();

            console.log("Refresh API successful");

            processQueue(null);

            console.log("Retrying original API:", originalRequest.url);

            return instance(originalRequest);
        } catch (refreshError) {
            console.error(
                "Refresh API failed:",
                refreshError.response?.status,
                refreshError.response?.data
            );

            processQueue(refreshError);

            return Promise.reject(refreshError);
        } finally {
            isRefreshing = false;
            console.log("Refresh process completed");
        }
    }
);

export default instance;

//const isDev = process.env.NODE_ENV === "development";
//const debugLog = (...args) => {
  //  if (isDev) console.log(...args);
//};