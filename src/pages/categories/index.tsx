import React from 'react';
import { NextSeo } from 'next-seo';
import Categories from '@src/components/Categories';

function CategoryPage() {
    return (
        <>
            <NextSeo title="カテゴリー" />
            <Categories />
        </>
    );
}

export default CategoryPage;
