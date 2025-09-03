import { useEffect } from 'react';
import { useAtom, useSetAtom } from 'jotai';
import { userAtomWithStorage } from '@src/store/atom/user.atom';
import { useCollection } from 'react-firebase-hooks/firestore';
import { enecolorsCollRef } from '@src/common/firebase/dbRefs';
import { enecolorsAtom } from '@src/store/atom/enecolors.atom';
import { Enecolor } from '@src/types/block';
import { orderBy } from 'lodash';

export default function useEnecolors() {
    const [enecolors, setEnecolors] = useAtom(enecolorsAtom);
    const [userInfo] = useAtom(userAtomWithStorage);
    const [values, loading, error] = useCollection(enecolorsCollRef(userInfo?.id || ''));
    useEffect(() => {
        if (error || loading || (!loading && !values)) return setEnecolors(null);
        const _enecolors: Enecolor[] = values.docs.map((doc) => {
            return {
                id: doc.id,
                name: doc.data().name,
                groupsText: doc.data().groupsText,
                userInput: doc.data().userInput,
                ...doc.data(),
            };
        });
        setEnecolors(_enecolors);
    }, [userInfo?.id, values, error, loading]);

    return { loading, enecolors };
}
