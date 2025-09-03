import React from 'react';
import MainImage from '@src/components/imagePage/MainImage';
import useGetImageFolders from '@src/hooks/useGetImageFolders';
import { useRouter } from 'next/router';
import { NextSeo } from 'next-seo';
type Props = {};

function Index({}: Props) {
    useGetImageFolders();
    const router = useRouter();
    const {
        query: { id },
    } = router;

    return (
        <>
            <NextSeo title="メディア" />
            <MainImage isSubFolder={true} folderId={id as string} />
        </>
    );
}

export default Index;
