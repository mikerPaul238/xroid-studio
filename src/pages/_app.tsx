import '@src/styles/globals.css';
import 'react-toastify/dist/ReactToastify.css';
import 'slick-carousel/slick/slick.css';
import 'slick-carousel/slick/slick-theme.css';
import type { ReactElement, ReactNode } from 'react';
import React, { useEffect, useState } from 'react';
import type { NextPage } from 'next';
import type { AppProps } from 'next/app';
import Layout from '@src/components/Layout';
import { axiosConfigs } from '@src/configs/axios';
import { onAuthStateChanged } from '@firebase/auth';
import { auth } from '@src/configs/firebase';
import { useRouter } from 'next/router';
import { ToastContainer } from 'react-toastify';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import ReduxProvider from '@src/redux/Provider';
import { AUTH_PATHS } from '@src/constants/routes';
import { LoadingPageCustom } from '@src/components/custom/LoadingPageCustom';
import { DefaultSeo } from 'next-seo';
import NextSeo from '../../next-seo.config';
import { ConfigProvider } from 'antd';
import jaJP from 'antd/locale/ja_JP';
import { usePathname } from 'next/navigation';
import dayjs from 'dayjs'
import advancedFormat from 'dayjs/plugin/advancedFormat'
import customParseFormat from 'dayjs/plugin/customParseFormat'
import localeData from 'dayjs/plugin/localeData'
import weekday from 'dayjs/plugin/weekday'
import weekOfYear from 'dayjs/plugin/weekOfYear'
import weekYear from 'dayjs/plugin/weekYear'

dayjs.extend(customParseFormat)
dayjs.extend(advancedFormat)
dayjs.extend(weekday)
dayjs.extend(localeData)
dayjs.extend(weekOfYear)
dayjs.extend(weekYear)

axiosConfigs();

export type NextPageWithLayout<P = {}, IP = P> = NextPage<P, IP> & {
    getLayout?: (page: ReactElement) => ReactNode;
};

type AppPropsWithLayout = AppProps & {
    Component: NextPageWithLayout;
};

const queryClient = new QueryClient();

function MyApp({ Component, pageProps }: AppPropsWithLayout) {
    const router = useRouter();
    const [user, setUser] = useState(null);
    const pathname = usePathname();

    useEffect(() => {
        // if keydown is Command+S or Ctrl+S, prevent default behavior
        const keydownHandler = (e: KeyboardEvent) => {
            if ((e.metaKey || e.ctrlKey) && e.key === 's') {
                e.preventDefault();
            }
        };
        window.addEventListener('keydown', keydownHandler);
        return () => {
            window.removeEventListener('keydown', keydownHandler);
        };
    }, []);

    useEffect(() => {
        return onAuthStateChanged(auth, (user) => {
            if (!user && !AUTH_PATHS.includes(pathname)) {
                router.push('/auth/login');
            }
            setUser(user);
        });
    }, []);

    const getLayout = Component.getLayout ?? ((page) => <Layout>{page}</Layout>);

    if (!user && !AUTH_PATHS.includes(pathname)) return <LoadingPageCustom />;

    return (
        <>
            <DefaultSeo
                {...NextSeo}
                additionalMetaTags={[
                    {
                        name: 'description',
                        content: 'メントロイドアドミン',
                    },
                    {
                        property: 'og:site_name',
                        content: 'ロゴとxroid studio',
                    },
                    {
                        property: 'og:type',
                        content: 'website',
                    },
                ]}
            />
            <QueryClientProvider client={queryClient}>
                <ConfigProvider
                    locale={jaJP}
                    theme={{
                        components: {
                            Select: {
                                colorPrimary: '#000000',
                                colorPrimaryHover: '000000',
                            },
                            Input: {
                                colorPrimary: '#000000',
                                hoverBorderColor: '#000000',
                                activeBorderColor: '#000000',
                                activeShadow: '#A0AAB4',
                            },
                            InputNumber: {
                                colorPrimary: '#000000',
                                hoverBorderColor: '#000000',
                                activeBorderColor: '#000000',
                                activeShadow: '#A0AAB4',
                            },
                        },
                    }}
                >
                    <ReduxProvider>
                        {getLayout(<Component {...pageProps} />)}
                    </ReduxProvider>
                </ConfigProvider>
            </QueryClientProvider>
            <ToastContainer />
        </>
    );
}

export default MyApp;
