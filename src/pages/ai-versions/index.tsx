import AIVersions from '@src/components/AIVersions';
import { NextSeo } from 'next-seo';
import React from 'react';

const AIVersionPage = () => {
    return (
        <>
            <NextSeo title="AIバージョン" />
            <AIVersions />
        </>
    );
};

export default AIVersionPage;
