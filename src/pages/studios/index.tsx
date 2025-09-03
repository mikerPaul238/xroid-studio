import Studios from '@src/components/Studios';
import { NextSeo } from 'next-seo';
import React from 'react';

const StudioPage = () => {
    return (
        <>
            <NextSeo title="スタジオ一管理" />
            <Studios />
        </>
    );
};

export default StudioPage;
