import React, { useEffect, useState } from 'react';
import useGetImageFolders from '@src/hooks/useGetImageFolders';
import { imageFoldersAtom } from '@src/store/atom/folders.atom';
import { selectedImageFolderAtom } from '@src/store/atom/selectedFolder.atom';
import { useAtomValue } from 'jotai';
import MainImage from '@src/components/imagePage/MainImage';
import { Folder } from '@src/types/folders';
import { NextSeo } from 'next-seo';

function Images(props) {
    useGetImageFolders();
    const imageFolders = useAtomValue(imageFoldersAtom);
    const selectedImageFolder = useAtomValue(selectedImageFolderAtom);
    const [subImageFolders, setSubImageFolders] = useState<Folder[]>([]);

    useEffect(() => {
        if (!imageFolders?.length || !selectedImageFolder?.id) return;
        const result = imageFolders?.filter((folder) => folder.parentId === selectedImageFolder.id);
        setSubImageFolders(result);
    }, [imageFolders, selectedImageFolder?.id]);

    return (
        <>
            <NextSeo title="メディア" />
            <MainImage subImageFolders={subImageFolders} isSubFolder={false} />
        </>
    );
}

export default Images;
