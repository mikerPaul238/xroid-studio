import React from 'react';
import { Button, Modal } from 'antd';
import classNames from 'classnames';
import { useRouter } from 'next/router';
import { RootState, useAppSelector } from '@src/redux/store';
import { PLAN_TYPES } from '@src/constants/plan';
import ListButtonAddNewTypeOfChapter from '@src/components/Content/custom/ListButtonAddNewTypeOfChapter';
import { chapterIndex } from '@src/common/getMaxChapterIndex';
import AddBannerDialog from '@src/components/Home/Modals/AddBannerDialog';
import { Chapter } from '@src/types/types';

type Props = {
    open: boolean;
    onClose: () => void;
    chapters?: Chapter[];
    contentId?: string;
};

function AddChapterModal({ open, onClose, chapters, contentId }: Props) {
    const router = useRouter();
    const studio = useAppSelector((state) => state.studioReducer.studio);
    const subFolder = useAppSelector((state: RootState) => state.folderIdReducer.value);
    const [addBanner, setAddBanner] = React.useState(false);

    const isLocked = React.useMemo(() => {
        return [PLAN_TYPES.FREE, PLAN_TYPES.PLUS].includes(studio?.plan);
    }, [studio]);

    const getMaxIndex = () => {
        if (chapters?.length) {
            return Math.max(...chapters?.map((chapter) => chapter?.chapterIndex));
        }
        return 0;
    };

    return (
        <>
            <Modal
                title="次のシナリオがありません。 新規作成しますか？"
                open={open}
                centered
                footer={null}
                onCancel={onClose}
                className="modal-custom-delete"
            >
                <div className="grid grid-cols-2 gap-1 px-2 w-full">
                    <Button
                        type="primary"
                        className={classNames('capitalize font-bold text-xs h-9', {
                            'px-1': isLocked,
                        })}
                        onClick={() => {
                            router.push(
                                !subFolder
                                    ? `/contents/${contentId}/createChapter`
                                    : `/contents/subFolder/${subFolder}/subContent/${contentId}/createChapter`
                            );
                            onClose();
                        }}
                    >
                        <div className="flex items-center text-center gap-1">シナリオ</div>
                    </Button>
                    <Button
                        type="primary"
                        className={classNames('capitalize text-xs h-9 font-bold', {
                            disable: isLocked,
                        })}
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
            </Modal>

            {addBanner && (
                <AddBannerDialog
                    maxIndex={chapterIndex(chapters)}
                    isCreate
                    open={addBanner}
                    setOpen={setAddBanner}
                    contentId={contentId}
                />
            )}
        </>
    );
}

export default AddChapterModal;
