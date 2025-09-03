import React from 'react';
import HomePage from '@src/components/Home';
import { NextSeo } from 'next-seo';

function Contents() {
    return (
        <>
            <NextSeo title="コンテンツ" />
            <HomePage />
        </>
    );
}

export default Contents;
