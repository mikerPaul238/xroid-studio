import {
    COOKIE_XROID_ACCESS_TOKEN_KEY,
    COOKIE_XROID_CUSTOM_TOKEN_KEY,
    COOKIE_XROID_REFRESH_TOKEN_KEY,
} from '@src/configs/constants';
import { setCookie } from 'cookies-next';
const isDev = process.env.NEXT_PUBLIC_APP_ENV === 'development';
const domain = isDev ? 'localhost' : '.xroid.ai';

const options = {
    path: '/',
    domain: domain,
};

export const setTokens = async (access_token: string, refresh_token: string, custom_token: string) => {
  try {
      setCookie(COOKIE_XROID_ACCESS_TOKEN_KEY, access_token);
      setCookie(COOKIE_XROID_REFRESH_TOKEN_KEY, refresh_token);
      setCookie(COOKIE_XROID_CUSTOM_TOKEN_KEY, custom_token, options);
  } catch (e) {
      console.log(e);
  }
};
