import { useEffect, useState } from 'react';
import { useCollection } from 'react-firebase-hooks/firestore';
import { eneColorRankTextSettingsRef } from '@src/common/firebase/dbRefs';
import { useAtom } from 'jotai';
import { userAtomWithStorage } from '@src/store/atom/user.atom';
import { SaveSetting } from '@src/types/block';

export const useGetEnecolorRankTextSettings = () => {
    const [eneColorRankTextSettings, setEneColorRankTextSettings] = useState<SaveSetting[]>([]);
    const [userInfo] = useAtom<any>(userAtomWithStorage);
    const userId = userInfo?.id;
    const _eneColorRankTextSettingsRef = userId && eneColorRankTextSettingsRef(userId);
    const [values, loading, error] = useCollection(_eneColorRankTextSettingsRef);
    useEffect(() => {
        if (error || loading || (!loading && !values)) return setEneColorRankTextSettings(null);
        const _eneColorSettings = values.docs.map((document) => {
            return {
                ...document.data(),
                id: document.id,
            } as SaveSetting;
        });
        setEneColorRankTextSettings(
            _eneColorSettings.sort((a, b) => a.title.localeCompare(b.title, undefined, { numeric: true }))
        );
    }, [values, error, loading, userId]);

    return { eneColorRankTextSettings, loading, error };
};
