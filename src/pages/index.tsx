import type { ReactElement } from 'react';
import { useEffect } from 'react';
import type { NextPageWithLayout } from './_app';
import Layout from '@src/components/Layout';
import { LoadingPageCustom } from '@src/components/custom/LoadingPageCustom';
import { useRouter } from 'next/router';

const Page: NextPageWithLayout = () => {
    const router = useRouter();

    useEffect(() => {
        router.push('/contents');
    }, []);

    return <LoadingPageCustom />;
};

Page.getLayout = function getLayout(page: ReactElement) {
    return <Layout>{page}</Layout>;
};

export default Page;
