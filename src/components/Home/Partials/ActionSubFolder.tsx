import * as React from 'react';
import { toast } from 'react-toastify';
import { deleteFolder } from '@src/common/commonApis/folderApi';
import { getListFolder } from '@src/common/folders';
import { useAtom } from 'jotai';
import { foldersAtom, imageFoldersAtom } from '@src/store/atom/folders.atom';
import AddSubFolderDialog from '@src/components/Home/Modals/AddSubFolderDialog';
import { Folder } from '@src/types/folders';
import MenuAction from '@src/components/Common/Partials/MenuAction';
import DeleteConfirmModal from '@src/components/Common/Modals/DeleteConfirmModal';

type Props = {
    subFolder: Folder;
    className?: string;
    folderType?: string;
};

export default function ActionSubFolderPopover({ subFolder, className = '', folderType = 'content' }: Props) {
    const [isEdit, setIsEdit] = React.useState(false);
    const [isDelete, setIsDelete] = React.useState(false);
    const [, setFolders] = useAtom(foldersAtom);
    const [, setImageFolders] = useAtom(imageFoldersAtom);

    const handleDelete = async () => {
        try {
            await deleteFolder(subFolder.id);
            const listFolder = await getListFolder(folderType || 'content');
            if (folderType === 'image') {
                setImageFolders(listFolder);
            } else {
                setFolders(listFolder);
            }
            setIsDelete(false);
            toast.success('フォルダーを削除しました。', { autoClose: 3000 });
        } catch (e) {
            console.log(e);
            toast.error(e);
        }
    };

    return (
        <div className={className} onClick={(e) => e.stopPropagation()}>
            <MenuAction onDelete={() => setIsDelete(true)} onEdit={() => setIsEdit(true)} />

            {isEdit && (
                <AddSubFolderDialog
                    isSubFolder={true}
                    subFolder={subFolder}
                    open={isEdit}
                    setOpen={setIsEdit}
                    setFolders={folderType === 'image' ? setImageFolders : setFolders}
                    folderType={folderType}
                />
            )}
            {isDelete && (
                <DeleteConfirmModal
                    title={`このフォルダを削除してもよろしいですか？`}
                    open={isDelete}
                    onClose={() => setIsDelete(false)}
                    onSubmit={handleDelete}
                />
            )}
        </div>
    );
}
