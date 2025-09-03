import React from 'react';
import Prompts from '@src/components/Prompts';
import { NextSeo } from 'next-seo';

const PromptsPage = () => {
    return (
        <>
            <NextSeo title="プロンプト" />
            <Prompts />
        </>
    );
};

export default PromptsPage;
