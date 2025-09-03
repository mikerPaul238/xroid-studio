import { useEffect } from 'react';
import { useCollection } from 'react-firebase-hooks/firestore';
import { orderBy } from 'lodash';
import { adminPopupRef } from '@src/common/firebase/dbRefs';
import { usePopup } from '@src/store/atom/popups.atom';
import { PopupData } from '@src/types/types';
import { useAtom } from 'jotai';
import { userAtomWithStorage } from '@src/store/atom/user.atom';

export default function useAdminPopups() {
    const [userInfo] = useAtom(userAtomWithStorage);
    const [, setPopupData] = usePopup();
    const [values, loading, error] = useCollection(adminPopupRef(userInfo?.id));
    useEffect(() => {
        if (error || loading || (!loading && !values)) return setPopupData(null);
        const _adminPopups: PopupData[] = values.docs.map((doc) => {
            return {
                id: doc.id,
                ...doc.data(),
            };
        });
        const sortAdminPopups = orderBy(_adminPopups, ['index'], ['desc']);
        setPopupData(sortAdminPopups);
    }, [values, error, loading]);
}
