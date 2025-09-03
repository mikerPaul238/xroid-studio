import React, { useEffect, useState } from 'react';
import { BannerData } from '@src/types/types';
import { deleteBanner, updateBanner } from '@src/common/commonApis/bannerAndUploadApis';
import { toast } from 'react-toastify';
import TableBanner from '@src/components/bannerPopup/Partials/TableBanner';
import useAdminBanners from '@src/hooks/useAdminBanners';
import { useBanner } from '@src/store/atom/banners.atom';
import DeleteConfirmModal from '@src/components/Common/Modals/DeleteConfirmModal';
import BannerModal from '../Modals/BannerModal';
import { Button } from '@mui/material';

type Props = {};

function Banner({}: Props) {
    useAdminBanners();
    const [adminBanner] = useBanner();
    const [dataSource, setDataSource] = useState<BannerData[]>([]);
    const [rowSelected, setRowSelected] = useState<BannerData | null>(null);
    const [openEditor, setOpenEditor] = useState<boolean>(false);
    const [openConfirmDelete, setOpenConfirmDelete] = useState<boolean>(false);

    useEffect(() => {
        setDataSource(adminBanner || []);
    }, [adminBanner]);

    const handleDelete = async () => {
        try {
            await deleteBanner(rowSelected.id);
            toast.success('削除しました');
        } catch (e) {
            console.log(e);
            toast.error('エラーが発生しました。もう一度お試しください。');
        } finally {
            setOpenConfirmDelete(false);
        }
    };

    const handleChangeStatus = async (item: BannerData) => {
        const editBanner = {
            ...item,
            isHidden: !item.isHidden,
        };
        try {
            await updateBanner(editBanner);
        } catch (e) {
            console.log(e);
        }
    };

    return (
        <>
            <div className="flex justify-between items-start">
                <div className="flex">
                    <Button
                        className={'max-h-[40px]'}
                        variant="contained"
                        component="label"
                        startIcon={<img src={'/images/addImageIcon.svg'} alt={''} />}
                        onClick={() => setOpenEditor(true)}
                    >
                        より多くの写真
                    </Button>
                    <div className="ml-6 text-xs text-[#9B9B9B]">
                        バナーのサイズ推奨
                        <br />
                        <span className="h-[5px] w-[5px] bg-[#9B9B9B] rounded-[50%] inline-block mx-3"></span>
                        バナーに設定するすべての画像のサイズは同じで
                        <br />
                        <span className="h-[5px] w-[5px] bg-[#9B9B9B] rounded-[50%] inline-block mx-3"></span>
                        縦＝横 x 0.6にしてください。
                    </div>
                </div>
                <div className="mr-5">{dataSource?.length || 0}件</div>
            </div>
            <div className="mt-6 overflow-auto">
                <TableBanner
                    dataSource={dataSource}
                    onRow={setRowSelected}
                    onOpenEditor={setOpenEditor}
                    onOpenDelete={setOpenConfirmDelete}
                    onStatus={handleChangeStatus}
                />
            </div>
            <DeleteConfirmModal
                title="バナーを削除しますか？"
                open={openConfirmDelete}
                onClose={() => setOpenConfirmDelete(false)}
                onSubmit={() => handleDelete()}
            />
            <BannerModal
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

export default Banner;
