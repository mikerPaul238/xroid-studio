import React, { useEffect, useState } from 'react';
import { PopupData } from '@src/types/types';
import TablePopup from '@src/components/bannerPopup/Partials/TablePopup';
import useAdminPopups from '@src/hooks/useAdminPopups';
import { usePopup } from '@src/store/atom/popups.atom';
import { deletePopup, updatePopup } from '@src/common/commonApis/bannerAndUploadApis';
import { toast } from 'react-toastify';
import DeleteConfirmModal from '@src/components/Common/Modals/DeleteConfirmModal';
import PopupModal from '../Modals/PopupModal';
import { Button } from '@mui/material';

type Props = {};

function Popup({}: Props) {
    useAdminPopups();
    const [adminPopup] = usePopup();
    const [dataSource, setDataSource] = useState<PopupData[]>([]);
    const [rowSelected, setRowSelected] = useState<PopupData | null>(null);
    const [openEditor, setOpenEditor] = useState<boolean>(false);
    const [openConfirmDelete, setOpenConfirmDelete] = useState<boolean>(false);

    useEffect(() => {
        setDataSource(adminPopup || []);
    }, [adminPopup]);

    const handleDelete = async () => {
        try {
            await deletePopup(rowSelected.id);
            toast.success('削除しました');
        } catch (e) {
            console.log(e);
            toast.error('エラーが発生しました。もう一度お試しください。');
        } finally {
            setOpenConfirmDelete(false);
        }
    };

    const handleChangeStatus = async (item: PopupData) => {
        const editBanner = {
            ...item,
            isHidden: !item.isHidden,
        };
        try {
            await updatePopup(editBanner);
        } catch (e) {
            console.log(e);
        }
    };

    return (
        <>
            <div className="flex justify-between items-start">
                <Button
                    className="max-h-[40px]"
                    variant="contained"
                    component="label"
                    startIcon={<img src={'/images/addImageIcon.svg'} alt={''} />}
                    onClick={() => setOpenEditor(true)}
                >
                    より多くの写真
                </Button>
                <div className="mr-5">{dataSource?.length || 0}件</div>
            </div>
            <div className="text-xs w-full">
                <div className="mt-6 w-full">
                    <div className="grid grid-cols-auto gap-4 w-full">
                        <TablePopup
                            dataSource={dataSource}
                            onRow={setRowSelected}
                            onOpenEditor={setOpenEditor}
                            onOpenDelete={setOpenConfirmDelete}
                            onStatus={handleChangeStatus}
                        />
                    </div>
                </div>
                <DeleteConfirmModal
                    title="ポップアップを削除しますか？"
                    open={openConfirmDelete}
                    onClose={() => setOpenConfirmDelete(false)}
                    onSubmit={() => handleDelete()}
                />
            </div>
            <PopupModal
                open={openEditor}
                onClose={() => {
                    setOpenEditor(false);
                    setRowSelected(null);
                }}
                item={rowSelected}
            />
        </>
    );
}

export default Popup;
