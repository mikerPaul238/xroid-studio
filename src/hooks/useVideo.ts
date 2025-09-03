import { useEffect, useState } from 'react';
import { Image } from '@src/types/types';
import { useAtom } from 'jotai/index';
import { userAtomWithStorage } from '@src/store/atom/user.atom';
import { useCollection } from 'react-firebase-hooks/firestore';
import { videosRef } from '@src/common/firebase/dbRefs';

export function useVideo() {
    const [userInfo] = useAtom<any>(userAtomWithStorage);
    const [listAllVideos, setListAllVideos] = useState<Image[]>([]);
    const [values, loading, error] = useCollection(videosRef(userInfo?.id || ''));
    useEffect(() => {
        if (error || loading || (!loading && !values) || !userInfo?.id) return setListAllVideos(null);
        const _listVideos = values.docs.map((doc) => {
            return {
                ...doc.data(),
                id: doc.id,
            };
        });
        setListAllVideos(_listVideos);
    }, [userInfo?.id, values, loading, error]);
    return { loadingVideos: loading, listAllVideos };
}
