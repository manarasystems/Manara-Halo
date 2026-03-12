import axios from "axios";
import { authenticate } from "./authenticate.ts";
import { getLoginParams } from "../lib/getLoginParams.ts";
// import { showSnackbar } from "../reducers/appReducer/AppActions.ts";
// import { Store } from "redux";
// import { RootState } from "../reducers/store.ts";

// let store: Store<RootState>;
let user_token: string;
let siteOrigin: string;
let auth_url: string;
let isRefreshing = false;
let failedQueue: any = [];
let tokenUpdateCallback: ((token: string) => void) | null = null;

const processQueue = (error: any, token: any = null) => {
    failedQueue.forEach((prom: any) => {
        if (error) {
            prom.reject(error);
        } else {
            prom.resolve(token);
        }
    });

    failedQueue = [];
};

export const injectToken = (token: string, origin: string, authUrl: string) => {
    siteOrigin = origin;
    user_token = token;
    auth_url = authUrl
};

export const setTokenUpdateCallback = (callback: (token: string) => void) => {
    tokenUpdateCallback = callback;
};

axios.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;

        if (error.response?.status === 403 && !originalRequest._retry) {

            if (isRefreshing) {
                return new Promise((resolve, reject) => {
                    failedQueue.push({ resolve, reject });
                })
                    .then((token) => {
                        originalRequest.headers["Authorization"] = `Bearer ${token}`;
                        return axios(originalRequest);
                    })
                    .catch((err) => {
                        return Promise.reject(err);
                    });
            }
            originalRequest._retry = true;
            isRefreshing = true;
            const userToken = user_token;

            try {
                const { data, authenticationMethod } = getLoginParams(
                    userToken,
                    undefined,
                    undefined,
                    siteOrigin || siteOrigin,
                );
                const accessToken = await authenticate(authenticationMethod, data, auth_url);

                if (accessToken) {
                    // accessToken from authenticate.ts is just the token string, format it with Bearer
                    const bearerToken = `Bearer ${accessToken}`;
                    processQueue(null, accessToken);
                    isRefreshing = false;

                    // Notify App.tsx about the new token (pass Bearer format to match App.tsx expectations)
                    if (tokenUpdateCallback) {
                        tokenUpdateCallback(bearerToken);
                    }

                    originalRequest.headers["Authorization"] = bearerToken;
                    return axios(originalRequest);
                }
                processQueue(new Error("Token refresh failed"), null);
                isRefreshing = false;
                return Promise.reject(error);
            } catch (err) {
                // showSnackbar("Error while fetching user token");
                processQueue(err, null);
                isRefreshing = false;
                return Promise.reject(err);
            }
        }

        return Promise.reject(error);
    },
);