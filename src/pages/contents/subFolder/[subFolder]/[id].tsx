import React from 'react';
import MainContent from '@src/components/Content/MainContent';
import { useRouter } from 'next/router';
import { NextSeo } from 'next-seo';

function CreateContentSubFolder() {
    const router = useRouter();
    const { id, subFolder }: any = router.query;
    return (
        <>
            <NextSeo title="コンテンツ" />
            <MainContent id={id} subFolder={subFolder} />;
        </>
    );
}

export default CreateContentSubFolder;
