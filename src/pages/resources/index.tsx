import React from 'react';
import Resources from '@src/components/Resources';
import { NextSeo } from 'next-seo';

function ResourcePage() {
    return (
        <>
            <NextSeo title="資源ファイル" />
            <Resources />
        </>
    );
}

export default ResourcePage;
