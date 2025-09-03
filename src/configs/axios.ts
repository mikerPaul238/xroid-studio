import axios from 'axios';
import { makeUseAxios } from 'axios-hooks';
import { BASE_API_URL, FRESH_TOKEN } from '@src/auth/urls';
import { auth } from './firebase';
import { removeAllTokens } from '@src/auth/removeAllTokens';
import { getCookie, setCookie } from 'cookies-next';
import {
    COOKIE_XROID_ACCESS_TOKEN_KEY,
    COOKIE_XROID_CUSTOM_TOKEN_KEY,
    COOKIE_XROID_REFRESH_TOKEN_KEY,
} from './constants';
import { signOut } from 'firebase/auth';

const isDev = process.env.NEXT_PUBLIC_APP_ENV === 'development';
const domain = isDev ? 'localhost' : '.xroid.ai';

const options = {
    path: '/',
    domain: domain,
};

axios.defaults.baseURL = BASE_API_URL;

export const axiosConfigs = () => {
    //REQUEST
    axios.interceptors.request.use(
        async (config: any) => {
            const token = await auth.currentUser?.getIdToken();
            if (token) {
                config.headers['Authorization'] = `Bearer ${token}`;
            }

            return config;
        },
        (error) => {
            return Promise.reject(error);
        }
    );

    //RESPONSE
    axios.interceptors.response.use(
        function (response) {
            return response;
        },
        async function (error) {
            // return message
            if (error?.response?.status == 400) {
                return Promise.reject(error?.response?.data?.message);
            }

            const originalRequest = error.config;
            if (error?.response?.status === 401 && !originalRequest._retry) {
                originalRequest._retry = true; // Mark the request as retried to avoid infinite loops.
                try {
                    const refreshToken = getCookie(COOKIE_XROID_REFRESH_TOKEN_KEY); // Retrieve the stored refresh token.
                    // Make a request to your auth server to refresh the token.
                    const response = await axios.post(`${FRESH_TOKEN}`, {
                        refreshToken,
                    });
                    const { accessToken, firebaseToken } = response.data;
                    // Store the new access and refresh tokens.
                    setCookie(COOKIE_XROID_ACCESS_TOKEN_KEY, accessToken);
                    setCookie(COOKIE_XROID_CUSTOM_TOKEN_KEY, firebaseToken, options);

                    // Update the authorization header with the new access token.
                    axios.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
                    return makeUseAxios(originalRequest); // Retry the original request with the new access token.
                } catch (refreshError) {
                    // Handle refresh token errors by clearing stored tokens and redirecting to the login page.
                    // await signOut(auth);
                    console.error('Token refresh failed:', refreshError);
                    signOut(auth);
                    removeAllTokens();
                    // window.location.href = '/auth/login';
                    return Promise.reject(refreshError);
                }
            }

            // check error firebase
            if (error?.response?.status == 500 && error?.response?.data?.error_code) {
                return Promise.reject(error);
            }
            return Promise.reject(error?.response?.data?.message || 'システムエラーが発生しました');
        }
    );
};

export const useAxios = makeUseAxios();
