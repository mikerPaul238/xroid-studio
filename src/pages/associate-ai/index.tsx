import React from 'react';
import { useAtom } from 'jotai/index';
import { userAtomWithStorage } from '@src/store/atom/user.atom';
import QaDocList from '@src/components/Associate';
import { NextSeo } from 'next-seo';

function Index() {
    const [userInfo] = useAtom<any>(userAtomWithStorage);

    return (
        <>
            <NextSeo title="ナレッジ管理（RAG）" />
            <QaDocList userId={userInfo?.id} />
        </>
    );
}

export default Index;
