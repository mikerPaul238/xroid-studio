import React, { useMemo, useState } from 'react';
import { deleteContent } from '@src/common/commonApis/contentsApi';
import { toast } from 'react-toastify';
import { Button } from '@mui/material';
import { useRouter } from 'next/router';
import ListButtonAddNewTypeOfChapter from '@src/components/Content/custom/ListButtonAddNewTypeOfChapter';
import { chapterIndex } from '@src/common/getMaxChapterIndex';
import AddBannerDialog from '@src/components/Home/Modals/AddBannerDialog';
import { PLAN_TYPES } from '@src/constants/plan';
import classNames from 'classnames';
import { useAppSelector } from '@src/redux/store';
import LookIcon from '@src/components/Icons/LookIcon';
import DeleteConfirmModal from '@src/components/Common/Modals/DeleteConfirmModal';

type Props = {
    contentId?: string;
    subFolder?: boolean;
    subFolderId?: string;
    chapters?: any[];
};

function RemoveComponent({ contentId, subFolder, subFolderId, chapters }: Props) {
    const router = useRouter();
    const [addBanner, setAddBanner] = useState(false);
    const studio = useAppSelector((state) => state.studioReducer.studio);

    const isLocked = useMemo(() => {
        return [PLAN_TYPES.FREE, PLAN_TYPES.PLUS].includes(studio?.plan);
    }, [studio]);
    const handleDelete = async () => {
        try {
            await deleteContent(contentId);
            setOpen(false);
            toast.success('コンテンツを削除しました。', { autoClose: 3000 });
        } catch (e) {
            console.log(e);
            toast.error('コンテンツが削除できませんでした。');
        }
    };
    const [open, setOpen] = useState(false);
    const getMaxIndex = () => {
        if (chapters?.length) {
            return Math.max(...chapters?.map((chapter) => chapter?.chapterIndex));
        }
        return 0;
    };
    return (
        <div className="flex items-center justify-between flex-1 w-full h-10">
            <div className="grid grid-cols-2 gap-1 px-2 w-full">
                <Button
                    className={classNames('capitalize font-bold text-xs h-9', {
                        'px-1': isLocked,
                    })}
                    variant="contained"
                    onClick={() =>
                        router.push(
                            !subFolder
                                ? `/contents/${contentId}/createChapter`
                                : `/contents/subFolder/${subFolderId}/subContent/${contentId}/createChapter`
                        )
                    }
                >
                    <div className="flex items-center text-center gap-1">シナリオ</div>
                </Button>
                <Button
                    className={classNames('capitalize text-xs h-9 font-bold', {
                        disable: isLocked,
                    })}
                    variant="contained"
                    endIcon={isLocked && <LookIcon className="w-4 h-4" />}
                    onClick={() => !isLocked && setAddBanner(true)}
                >
                    <div className="flex items-center text-center">バナー</div>
                </Button>
                <ListButtonAddNewTypeOfChapter
                    className={''}
                    maxIndex={getMaxIndex()}
                    isLink={true}
                    contentId={contentId}
                />
                <ListButtonAddNewTypeOfChapter
                    className="flex flex-wrap gap-1 pl-3"
                    maxIndex={getMaxIndex()}
                    contentId={contentId}
                />
            </div>

            {open && (
                <DeleteConfirmModal
                    title="コンテンツを削除してもよろしいですか？"
                    open={open}
                    onClose={() => setOpen(false)}
                    onSubmit={handleDelete}
                />
            )}
            {addBanner && (
                <AddBannerDialog
                    maxIndex={chapterIndex(chapters)}
                    isCreate
                    open={addBanner}
                    setOpen={setAddBanner}
                    contentId={contentId}
                />
            )}
        </div>
    );
}

export default RemoveComponent;
