import * as React from 'react';
import { ReactNode, useEffect, useState } from 'react';

import { Avatar } from '@mui/material';
import { useRouter } from 'next/router';
import { loginAsync, loginEmailAsync } from '@src/auth/api';
import axios from 'axios';
import Image from 'next/image';
import { auth } from '@src/configs/firebase';
import { FacebookAuthProvider, GoogleAuthProvider, OAuthProvider, signInWithPopup, User, signOut } from 'firebase/auth';
import LoadingButton from '@mui/lab/LoadingButton';
import { CssTextField } from '@src/components/custom/CssTextField';
import InputAdornment from '@mui/material/InputAdornment';
import IconButton from '@mui/material/IconButton';
import { deepPurple } from '@mui/material/colors';
import ArrowBackIosIcon from '@mui/icons-material/ArrowBackIos';
import { NextSeo } from 'next-seo';
import AuthLayout from '@src/components/Auth/AuthLayout';
import Link from 'next/link';
import classNames from 'classnames';
import { FRESH_TOKEN } from '../../../auth/urls';
import StudioApi from '@src/common/commonApis/studioApi';
import {
    COOKIE_XROID_USER_INFO_KEY,
} from '@src/configs/constants';
import { setCookie } from 'cookies-next';
import { setTokens } from '@src/auth/setTokenAndRedirect';
import { useSetAtom } from 'jotai';
import { userAtomWithStorage } from '@src/store/atom/user.atom';

const ggProvider = new GoogleAuthProvider();
const fbProvider = new FacebookAuthProvider();
const appleProvider = new OAuthProvider('apple.com');

const dataSocial = [
    {
        name: 'GOOGLE',
        image: '/icons/google.svg',
        provider: ggProvider,
        title: 'Googleでログイン',
        backgroundColor: '#fff',
    },
    // {
    //     name: 'FACEBOOK',
    //     image: '/icons/facebook.svg',
    //     provider: fbProvider,
    //     title: 'Facebookでログイン',
    //     backgroundColor: '#1877F2',
    // },
    {
        name: 'APPLE',
        image: '/icons/apple.svg',
        provider: appleProvider,
        title: 'Appleでログイン',
        backgroundColor: '#000',
    },
];
export default function Login() {
    const router = useRouter();
    const [email, setEmail] = useState<string>('');
    const [password, setPassword] = useState<string>('');
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState(null);
    const passwordRef = React.useRef<HTMLInputElement>(null);
    const [user, setUser] = useState<User>(null);
    const [loadingEmail, setLoadingEmail] = useState(false);
    const [showPassword, setShowPassword] = useState<boolean>(false);
    const setUserInfo = useSetAtom(userAtomWithStorage);

    useEffect(() => {
        const handlePopState = (e) => {
            router.replace('/auth/login/');
        };
        window.addEventListener('popstate', handlePopState);
        return () => {
            window.removeEventListener('popstate', handlePopState);
        };
    }, [router]);

    const handleLogin = async () => {
        setLoading(true);
        setErrors(null);
        try {
            const user: any = await loginAsync(email, password, {});

            const { data } = await axios.post(FRESH_TOKEN, {
                refresh_token: user.stsTokenManager.refreshToken,
            });

            const config = {
                headers: {
                    Authorization: `Bearer ${data?.accessToken}`,
                },
            };

            await StudioApi.getInfo(config)
                .then((studioData) => {
                    setTokens(data?.accessToken, user?.stsTokenManager?.refreshToken, data?.customToken);
                    setCookie(COOKIE_XROID_USER_INFO_KEY, JSON.stringify(studioData));
                    setUserInfo(studioData)
                    router.push('/contents');
                })
                .catch((error) => {
                    console.log(error);
                    setErrors({ password: error });
                    signOut(auth);
                });
        } catch (err) {
            console.log(err.toString());
            signOut(auth);
            if (
                err &&
                ['The password is invalid', 'FirebaseError: Firebase: Error (auth/wrong-password).'].includes(
                    err.toString()
                )
            ) {
                setErrors({ password: 'パスワードは間違いです。' });
            }
            if (err && err.toString().includes('user-not-found')) {
                setErrors({ email: 'メールアドレスは誤りがあります。' });
            }
            if (err && err.toString().includes('invalid-email')) {
                setErrors({ email: '電子メール アドレスが無効です。' });
            }
            if (err && err.toString().includes('auth/too-many-requests')) {
                setErrors({ password: 'パスワードは間違いです。' });
            }
            if (err && err.toString().includes('auth/user-disabled')) {
                setErrors({ email: 'このアカウントは無効になっています。' });
            }
        } finally {
            setLoading(false);
        }
    };

    const socialLogin = async (provider) => {
        try {
            const result = await signInWithPopup(auth, provider);
            const loginData: any = result.user;

            const { data } = await axios.post(`${FRESH_TOKEN}`, {
                refresh_token: loginData?.stsTokenManager?.refreshToken,
            });

            const config = {
                headers: {
                    Authorization: `Bearer ${data?.accessToken}`,
                },
            };

            await StudioApi.getInfo(config)
                .then(async (studioData) => {
                    setTokens(data?.accessToken, loginData?.stsTokenManager?.refreshToken, data?.customToken);
                    setCookie(COOKIE_XROID_USER_INFO_KEY, JSON.stringify(studioData));
                    setUserInfo(studioData)
                    router.push('/contents');
                })
                .catch((error) => {
                    setEmail(loginData.email);
                    setErrors({ email: error });
                    signOut(auth);
                });
        } catch (err) {
            console.log('Error while signing', err.message);
        }
    };

    const handleClickShowPassword = () => {
        if (passwordRef.current) {
            const passwordField = passwordRef.current;
            const caretPosition = passwordField.selectionStart;
            setShowPassword((show) => !show);
            setTimeout(() => {
                passwordField.setSelectionRange(caretPosition, caretPosition);
                passwordField.focus();
            }, 0);
        }
    };

    const handleMouseDownPassword = (event: any, type?: string) => {
        if (type === 'back') {
            setPassword('');
        } else {
            event.preventDefault();
        }
    };

    const onClickGmail = async () => {
        if (!email) {
            setErrors({ email: '必ずメールアドレスを入力してください。' });
            return;
        }
        setLoadingEmail(true);
        try {
            const res = await loginEmailAsync(email);
            if (res) {
                setUser(res?.data);
                setErrors(null);
            }
        } catch (e) {
            if (e === 'There is no user record corresponding to the provided identifier.') {
                setErrors({ email: 'アカウントが登録されていません。アカウントを登録してください。' });
                setUser(null);
            }
        } finally {
            setLoadingEmail(false);
        }
    };
    return (
        <>
            <NextSeo title="ログイン" />
            <AuthLayout title={!user ? 'メールアドレスの入力' : 'ようこそ'}>
                {user && (
                    <div className="flex justify-between">
                        <div className="flex items-center gap-2 mb-5 text-black">
                            {user.photoURL ? (
                                <img src={user?.photoURL} className="w-[50px] rounded-full" alt="avatar" />
                            ) : (
                                <Avatar sx={{ bgcolor: deepPurple[300] }} className="w-[45px] h-[45px] text-[24px]">
                                    {user?.displayName?.[0]}
                                </Avatar>
                            )}
                            <div className="flex flex-col">
                                {user?.displayName && (
                                    <span className="max-w-[300px] overflow-hidden text-ellipsis">
                                        {user?.displayName}
                                    </span>
                                )}
                                <span>{user?.email ?? ''}</span>
                            </div>
                        </div>
                        <div>
                            <IconButton
                                className="w-[50px] h-[50px]"
                                aria-label="toggle password visibility"
                                onClick={() => setUser(null)}
                                onMouseDown={(e) => handleMouseDownPassword(e, 'back')}
                                edge="end"
                            >
                                <ArrowBackIosIcon />
                            </IconButton>
                        </div>
                    </div>
                )}
                {(errors?.email === 'メールアドレスが不正です。' || !user || (!user && errors)) && (
                    <div
                        className={classNames('mb-5 gap-2 flex justify-between', {
                            'items-start': errors?.email,
                            'items-center': !errors?.email,
                        })}
                    >
                        <CssTextField
                            size={'small'}
                            className={'w-3/4'}
                            id="emailLogin"
                            label={'メールアドレス'}
                            value={email}
                            onChange={(e: any) => setEmail(e.target.value)}
                            InputLabelProps={{ shrink: true }}
                            inputProps={{ style: { height: 28 } }}
                            error={errors?.email}
                            helperText={errors?.email}
                            onKeyDown={(e: { key: string }) => {
                                if (e.key === 'Enter') {
                                    passwordRef.current?.blur();
                                    onClickGmail().then();
                                }
                            }}
                        />
                        <LoadingButton
                            size={'large'}
                            loading={loadingEmail}
                            disabled={loadingEmail}
                            onClick={onClickGmail}
                            className={classNames('text-white font-bold px-[10px]', {
                                'bg-[#4CAF50]': !loadingEmail,
                                'bg-gray': loadingEmail,
                            })}
                            variant="contained"
                        >
                            ログイン
                        </LoadingButton>
                    </div>
                )}

                {user && (
                    <div
                        className={classNames('mb-5 flex justify-between', {
                            'items-start': errors?.password,
                            'items-center': !errors?.password,
                        })}
                    >
                        <CssTextField
                            type={showPassword ? 'text' : 'password'}
                            size="small"
                            className="w-3/4"
                            label="パスワード"
                            inputProps={{ style: { height: 28 } }}
                            onChange={(e: any) => setPassword(e.target.value)}
                            value={password}
                            error={errors?.password}
                            helperText={errors?.password}
                            inputRef={passwordRef}
                            InputProps={{
                                endAdornment: (
                                    <InputAdornment position="end">
                                        <IconButton
                                            aria-label="toggle password visibility"
                                            onClick={handleClickShowPassword}
                                            onMouseDown={handleMouseDownPassword}
                                            edge="end"
                                        >
                                            {showPassword ? (
                                                <img src={'/icons/eye.png'} alt={'eye'} />
                                            ) : (
                                                <img src={'/icons/hideEye.png'} alt={'hideEye'} />
                                            )}
                                        </IconButton>
                                    </InputAdornment>
                                ),
                            }}
                            onKeyDown={(e: { key: string }) => {
                                if (e.key === 'Enter') {
                                    passwordRef.current?.blur();
                                    handleLogin();
                                }
                            }}
                        />
                        <LoadingButton
                            size="large"
                            loading={loading}
                            disabled={loading}
                            onClick={() => handleLogin()}
                            className={classNames('text-white font-bold px-[10px]', {
                                'bg-[#4CAF50]': !loading,
                                'bg-gray': loading,
                            })}
                            variant="contained"
                        >
                            ログイン
                        </LoadingButton>
                    </div>
                )}
                <div className="text-center text-black">
                    <Link href="/auth/forgot-password" className="text-[#4CAF50] bg-transparent">
                        パスワードを忘れた方はこちら
                    </Link>
                    <div className="grid grid-cols-12 my-2">
                        <hr className="border-gray-100 opacity-30 col-span-5 w-full h-[1px] mt-4" />
                        <span className="col-span-2">または</span>
                        <hr className="border-gray-100 opacity-30 col-span-5 w-full h-[1px] mt-4" />
                    </div>
                    <div className="flex flex-col gap-5 pt-5 mb-4">
                        {dataSocial.map((item, index) => {
                            return (
                                <div
                                    key={index}
                                    onClick={() => socialLogin(item.provider)}
                                    style={{
                                        backgroundColor: item.backgroundColor,
                                    }}
                                    className={classNames(
                                        'grid grid-cols-12 text-black h-12 items-center justify-between w-full rounded-xl cursor-pointer hover:opacity-70',
                                        {
                                            'text-black': index === 0,
                                            'text-white': index !== 0,
                                        }
                                    )}
                                >
                                    <Image
                                        src={item.image}
                                        alt=""
                                        width={24}
                                        height={24}
                                        className="w-12 col-span-4 rounded-full cursor-pointer border-3"
                                    />
                                    <span className="flex col-span-8 my-auto font-bold uppercase justify-items-start">
                                        {item.title}
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                    <Link href="/auth/register" className="text-[#1976D2] bg-transparent">
                        ご登録はこちら
                    </Link>
                </div>
            </AuthLayout>
        </>
    );
}

Login.getLayout = (page: ReactNode) => page;
