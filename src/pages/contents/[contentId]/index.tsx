import React from 'react';
import MainContent from '@src/components/Content/MainContent';
import { useRouter } from 'next/router';
import { NextSeo } from 'next-seo';

function Index() {
    const router = useRouter();
    const { contentId }: any = router.query;
    return (
        <>
            <NextSeo title="コンテンツ" />
            <MainContent id={contentId} />
        </>
    );
}

export default Index;
