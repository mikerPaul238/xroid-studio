'use client';

import StudioApi from '@src/common/commonApis/studioApi';
import { auth } from '@src/configs/firebase';
import { setStudio } from '@src/redux/features/studioSlice';
import { onAuthStateChanged, signInWithCustomToken, signOut } from 'firebase/auth';
import { useDispatch } from 'react-redux';
import { deleteCookie, getCookie, setCookie } from 'cookies-next';
import { setAuth } from '@src/redux/features/authSlice';
import { COOKIE_XROID_ACCESS_TOKEN_KEY, COOKIE_XROID_CUSTOM_TOKEN_KEY } from '@src/configs/constants';
import axios from 'axios';
import { FRESH_TOKEN } from '@src/auth/urls';
import { setTokens } from '@src/auth/setTokenAndRedirect';
import { useSetAtom } from 'jotai';
import { userAtomWithStorage } from '@src/store/atom/user.atom';

export default function AuthProvider({ children }: { children: React.ReactNode }) {
    const dispatch = useDispatch();
    const setUserInfo = useSetAtom(userAtomWithStorage);

    onAuthStateChanged(auth, async (user: any) => {
        try {
            // GET STUDIO INFO
            if (user) {
                const refreshToken = user.refreshToken;

                const { data: tokenList } = await axios.post(FRESH_TOKEN, {
                    refresh_token: refreshToken,
                });

                setTokens(tokenList.accessToken, refreshToken, tokenList.customToken);

                const token = tokenList.accessToken
                setCookie(COOKIE_XROID_ACCESS_TOKEN_KEY, token);
                if (token) {
                    const config = {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                    };
                    const studio = await StudioApi.getInfo(config);

                    dispatch(setAuth(user));
                    dispatch(setStudio(studio));
                    setUserInfo(studio)
                } else {
                    await signOut(auth);
                }
            }

            if (!user && getCookie(COOKIE_XROID_CUSTOM_TOKEN_KEY)) {
                signInWithCustomToken(auth, getCookie(COOKIE_XROID_CUSTOM_TOKEN_KEY))
                    .then((userCredential) => {
                    })
                    .catch((error) => {
                        deleteCookie(COOKIE_XROID_CUSTOM_TOKEN_KEY);
                    });
            }
        } catch (error) {}
    });

    return <>{children}</>;
}
