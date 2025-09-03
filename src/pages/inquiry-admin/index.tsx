import InquiryAdmin from '@src/components/InquiryAdmin';
import { NextSeo } from 'next-seo';
import React from 'react';

const InquiryAdminPage = () => {
    return (
        <>
            <NextSeo title="サポート管理" />
            <InquiryAdmin />
        </>
    );
};

export default InquiryAdminPage;
