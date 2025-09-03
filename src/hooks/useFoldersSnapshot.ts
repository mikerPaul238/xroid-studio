import { useAtom } from 'jotai';
import { useEffect } from 'react';
import { useCollection } from 'react-firebase-hooks/firestore';
import { foldersRef } from '@src/common/firebase/dbRefs';
import { foldersAtom } from '@src/store/atom/folders.atom';
import { userAtomWithStorage } from '@src/store/atom/user.atom';
import { selectedFolderAtom } from '@src/store/atom/selectedFolder.atom';

export const useFoldersSnapshot = () => {
    const [userInfo] = useAtom(userAtomWithStorage);
    const [, setFolders] = useAtom(foldersAtom);
    const [selectedFolder, setSelectedFolder] = useAtom(selectedFolderAtom);
    const ref = foldersRef(userInfo?.id || '');
    const [values, loading, error] = useCollection(ref);

    useEffect(() => {
        if (error || loading || (!loading && !values)) return setFolders(null);

        const _folders = values.docs.map((doc) => {
            return {
                ...doc.data(),
                id: doc.id,
            };
        });
        setFolders(_folders);
        const folderList = _folders.filter((folder: any) => !folder.parentId);
        if (folderList?.length && !selectedFolder.id) return setSelectedFolder(folderList[0]);
        // setSelectedFolder(selectedFolder)
    }, [values, error, loading]);
};
