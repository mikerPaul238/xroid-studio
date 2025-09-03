import React from 'react';
import Purchase from '@src/components/Purchase';
import { NextSeo } from 'next-seo';

const PurchasePage = () => {
    return (
        <>
            <NextSeo title="購入" />
            <main className="max-w-full">
                <Purchase />
            </main>
        </>
    );
};

export default PurchasePage;
