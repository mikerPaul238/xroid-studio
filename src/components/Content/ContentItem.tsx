import React, { useMemo, useState } from 'react';
import { useRouter } from 'next/router';
import ChapterList from '@src/components/Chapter/ChapterList';
import { copyContent, deleteContent } from '@src/common/commonApis/contentsApi';
import { toast } from 'react-toastify';
import { Content } from '@src/types/content';
import classNames from 'classnames';
import { useDispatch } from 'react-redux';
import { setLoadingGlobal } from '@src/redux/features/loadingSlice';
import MenuAction from './Partials/MenuAction';
import DeleteConfirmModal from '../Common/Modals/DeleteConfirmModal';
import LabelStatus from './Partials/LabelStatus';
import { STATUS } from '@src/configs/constants';
import { useAppSelector } from '@src/redux/store';
import { PLAN_TYPES } from '@src/constants/plan';

type Props = {
    content: Content;
    className?: string;
    isSubFolder?: boolean;
};

function ContentItem({ content, className, isSubFolder }: Props) {
    const [isDelete, setIsDelete] = useState<boolean>(false);
    const router = useRouter();
    const dispatch = useDispatch();

    const studio = useAppSelector((state) => state.studioReducer.studio);

    const isEnterprise = useMemo(() => {
        return [PLAN_TYPES.ENTERPRISE].includes(studio?.plan);
    }, [studio]);

    const handleCopy = async (id: string) => {
        dispatch(setLoadingGlobal(true));
        await copyContent(id)
            .then(() => {
                toast.success('コピーしました。');
            })
            .catch((e) => {
                toast.error(e);
            })
            .finally(() => {
                dispatch(setLoadingGlobal(false));
            });
    };
    const handleDelete = async (id: string) => {
        dispatch(setLoadingGlobal(true));
        setIsDelete(false);
        await deleteContent(id)
            .then(() => {
                toast.success('削除しました。');
            })
            .catch((e) => {
                toast.error(e);
            })
            .finally(() => {
                dispatch(setLoadingGlobal(false));
            });
    };

    const handleRedirDetail = () => {
        router.push(
            `${!isSubFolder ? `/contents/${content.id}` : `/contents/subFolder/${router.query.subFolder}/${content.id}`}`
        );
    };

    const status = useMemo(() => {
        if (content?.viewOptions?.includes(STATUS.public)) return STATUS.public;
        if (content?.viewOptions?.includes(STATUS.private)) return STATUS.private;
        if (content?.viewOptions?.includes(STATUS.unlisted)) return STATUS.unlisted;
        return STATUS.private;
    }, [content]);

    return (
        <>
            <div key={content.id} className={classNames('flex flex-col', className)}>
                <div className="relative flex flex-col justify-between px-4 pb-3 overflow-hidden bg-white rounded-t-lg cursor-pointer contents-center xl:px-10 2xl:px-14">
                    {!isEnterprise && (
                        <LabelStatus
                            className="p-2 rounded flex m-auto justify-contents-center absolute left-0"
                            status={status}
                        ></LabelStatus>
                    )}

                    <div className=" h-4 w-6 rounded flex m-auto justify-contents-center absolute right-5">
                        <MenuAction
                            onEdit={handleRedirDetail}
                            onCopy={() => handleCopy(content.id)}
                            onDelete={() => {
                                setIsDelete(true);
                            }}
                        />
                    </div>
                    <div className="h-10">{content?.imageTitle && <span>{content?.imageTitle}</span>}</div>
                    <img
                        onClick={handleRedirDetail}
                        className={'h-20 border rounded-md object-contain w-full'}
                        src={content.thumbnail || '/icons/no-image-frees.png'}
                        alt="content-image"
                    />
                </div>
                <ChapterList isSubFolder={isSubFolder} contentId={content.id} title={content.title} />
            </div>
            {isDelete && (
                <DeleteConfirmModal
                    title={`このコス${content.title}を削除しますか？`}
                    open={isDelete}
                    onClose={() => setIsDelete(!isDelete)}
                    onSubmit={() => handleDelete(content.id)}
                />
            )}
        </>
    );
}

export default ContentItem;
