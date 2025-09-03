import { deleteCookie } from 'cookies-next';
import {
    COOKIE_XROID_ACCESS_TOKEN_KEY,
    COOKIE_XROID_CUSTOM_TOKEN_KEY,
    COOKIE_XROID_REFRESH_TOKEN_KEY,
    COOKIE_XROID_USER_INFO_KEY,
} from '@src/configs/constants';

const isDev = process.env.NEXT_PUBLIC_APP_ENV === 'development';
const domain = isDev ? 'localhost' : '.xroid.ai';

const options = {
    path: '/',
    domain: domain,
};

export const removeAllTokens = () => {
    deleteCookie(COOKIE_XROID_ACCESS_TOKEN_KEY);
    deleteCookie(COOKIE_XROID_REFRESH_TOKEN_KEY);
    deleteCookie(COOKIE_XROID_CUSTOM_TOKEN_KEY, options);
    deleteCookie(COOKIE_XROID_USER_INFO_KEY);
};
