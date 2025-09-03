import Inquiry from '@src/components/Inquiry';
import { NextSeo } from 'next-seo';
import React from 'react';

const InquiryPage = () => {
    return (
        <>
            <NextSeo title="サポート" />
            <Inquiry />
        </>
    );
};

export default InquiryPage;
