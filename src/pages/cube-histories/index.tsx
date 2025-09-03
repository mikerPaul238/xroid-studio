import React from 'react';
import { NextSeo } from 'next-seo';
import CubeHistoryList from '@src/components/CubeHistories';

const CubeHistoriesPage = () => {
    return (
        <>
            <NextSeo title="キューブ履歴" />
            <CubeHistoryList />
        </>
    );
};

export default CubeHistoriesPage;
