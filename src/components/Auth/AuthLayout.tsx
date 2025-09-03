import React, { ReactNode, useEffect, useState } from 'react';
import styles from '../../styles/Login.module.css';
import Link from 'next/link';
import { onAuthStateChanged, signInWithCustomToken } from 'firebase/auth';
import { auth } from '@src/configs/firebase';
import { useRouter } from 'next/router';
import { deleteCookie, getCookie } from 'cookies-next';
import { COOKIE_XROID_CUSTOM_TOKEN_KEY } from '@src/configs/constants';
import classNames from 'classnames';

interface Props {
    children: ReactNode;
    title: string;
}

const AuthLayout = ({ children, title }: Props) => {
    const router = useRouter();

    const [windowWidth, setWindowWidth] = useState(0);

    useEffect(() => {
      if (typeof window !== 'undefined') {
        setWindowWidth(window.innerWidth);
        const handleResize = () => setWindowWidth(window.innerWidth);
        window.addEventListener('resize', handleResize);
  
        return () => window.removeEventListener('resize', handleResize);
      }
    }, []);

    useEffect(() => {
        onAuthStateChanged(auth, async (user: any) => {
            try {
                if (user) {
                    router.push('/contents');
                }
                if (!user && getCookie(COOKIE_XROID_CUSTOM_TOKEN_KEY)) {
                    signInWithCustomToken(auth, getCookie(COOKIE_XROID_CUSTOM_TOKEN_KEY))
                        .then((userCredential) => {
                            router.push('/contents');
                        })
                        .catch((error) => {
                            deleteCookie(COOKIE_XROID_CUSTOM_TOKEN_KEY);
                        });
                }
            } catch (error) {}
        });
    }, []);
    return (
        <div className="bg-white min-w-fit h-[100vh] flex justify-center relative">
            {['メールアドレスの入力', 'ようこそ'].includes(title) && (
                <div
                    className={classNames('absolute  desktop:text-md text-xs font-bold text-black', {
                        'mt-3': title === 'ようこそ',
                        'mt-10': title === 'メールアドレスの入力',
                        "w-[500px]": windowWidth > 1600,
                        "w-[350px] right-[calc(50%-620px)] top-[calc(50%-288px)]": windowWidth < 1600
                    })}
                >
                    【お知らせ】
                    <br />
                    Xroidは会員システムを新しくいたしました。
                    <br />
                    それに伴い全会員が、2024年10月20日以降に初めてログインする際に、パスワードの再設定が必要です。
                    <br />
                    ログインができない方はお手数ですが「パスワードを忘れた方はこちら」をクリックし、パスワードの再設定をお願いいたします。
                </div>
            )}
            <div className="bg-white border-solid border-8 rounded-3xl border-black my-auto mx-2">
                <div className={`${styles.container} xl:w-[500px] w-[400px]`}>
                    <div className="flex justify-center relative pb-5">
                        <img src="/xRoidFavicon.ico" alt="logo" className="w-[50px] absolute top-0 left-0" />
                        <div className="text-black font-bold font-sans text-[32px] text-center">Xroid Studio</div>
                    </div>
                    <div className="text-center mb-5 text-black font-bold font-sans">{title}</div>
                    {children}
                    <div className="flex items-center justify-end mt-2">
                        <Link
                            href="/terms-of-service"
                            target="_blank"
                            className="text-[#717171] text-[12px] border-none"
                        >
                            利用規約
                        </Link>
                        <Link href="/policy" target="_blank" className="text-[#717171] text-[12px] ml-5 border-none">
                            プライバシーポリシー
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AuthLayout;
