import React from 'react';
import CreateChapter from '@src/pages/contents/[contentId]/[createChapter]';
import { NextSeo } from 'next-seo';

type props = {};

function CreateChapterSub({}: props) {
    return (
        <>
            <NextSeo title="コンテンツ" />
            <CreateChapter />;
        </>
    );
}

export default CreateChapterSub;
