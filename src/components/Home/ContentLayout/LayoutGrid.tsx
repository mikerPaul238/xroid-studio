import React, { Dispatch, SetStateAction, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/router';
import { Content } from '@src/types/content';
import { deleteContent } from '@src/common/commonApis/contentsApi';
import { toast } from 'react-toastify';
import { Button } from '@mui/material';
import AddSubFolderDialog from '@src/components/Home/Modals/AddSubFolderDialog';
import IconButton from '@mui/material/IconButton';
import LinearProgress from '@mui/material/LinearProgress';
import { useSetAtom } from 'jotai';
import { foldersAtom } from '@src/store/atom/folders.atom';
import DeleteForeverIcon from '@mui/icons-material/DeleteForever';
import { debounce, orderBy } from 'lodash';
import classNames from 'classnames';
import { SCROLL_THRESHOLD } from '@src/configs/constants';
import { useAppSelector } from '@src/redux/store';
import { CONTENT_FREE_MAX_COUNT, PLAN_TYPES } from '@src/constants/plan';
import LookIcon from '@src/components/Icons/LookIcon';
import { MdAdd } from 'react-icons/md';
import FolderItem from '../Partials/FolderItem';
import DeleteConfirmModal from '@src/components/Common/Modals/DeleteConfirmModal';

type Props = {
    data: Content[];
    countContent?: number;
    previousPage?: (boolean?) => void;
    nextPage?: () => void;
    page: number;
    setPage: Dispatch<SetStateAction<number>>;
    pageSize: number;
    subFolders?: any[];
    parentId?: string;
    loading?: boolean;
    isSubFolder?: boolean;
    folder?: string;
    onChangeFolder?: (id: string) => void;
    onLoadMoreData?: () => void;
    onLoading?: (boolean?) => void;
    isLoading?: boolean;
};

function LayoutGrid({
    data,
    isSubFolder,
    countContent,
    subFolders,
    parentId,
    loading = false,
    folder,
    onChangeFolder,
    onLoadMoreData,
    onLoading,
    isLoading,
}: Props) {
    const router = useRouter();
    const [isOpenAddSubFolder, setIsOpenAddSubFolder] = useState(false);
    const [open, setOpen] = useState(false);
    const [contentId, setContentId] = useState('');
    const setFolders = useSetAtom(foldersAtom);
    const [contents, setContents] = useState(null);
    const [isRemain, setIsRemain] = useState(false);

    const studio = useAppSelector((state) => state.studioReducer.studio);

    const isLooked = useMemo(() => {
        return [PLAN_TYPES.FREE, PLAN_TYPES.PLUS].includes(studio?.plan);
    }, [studio]);

    const isContentLooked = useMemo(() => {
        if (![PLAN_TYPES.FREE, PLAN_TYPES.PLUS].includes(studio?.plan)) return false;
        return (
            [PLAN_TYPES.FREE, PLAN_TYPES.PLUS].includes(studio?.plan) &&
            studio?.contentCount >= CONTENT_FREE_MAX_COUNT
        );
    }, [studio]);

    useEffect(() => {
        if (data?.length >= countContent) {
            setIsRemain(false);
            return;
        }
        setIsRemain(true);
    }, [countContent, data?.length]);

    const handleContentCreate = () => {
        if (isContentLooked) return;
        router.push(`${!folder ? '/contents/create' : `/contents/subFolder/${folder}/create/`}`);
    };

    const handleDelete = async () => {
        try {
            await deleteContent(contentId);
            setOpen(false);
            toast.success('コンテンツを削除しました。', { autoClose: 3000 });
        } catch (e) {
            console.log(e);
            toast.error(e);
        }
    };
    useEffect(() => {
        if (data) {
            let _data = orderBy(data, ['index', 'updatedAt'], ['asc', 'asc']);
            setContents(_data);
        } else {
            setContents(data);
        }
    }, [data]);

    useEffect(() => {
        const handleScroll = debounce(() => {
            const { scrollTop, scrollHeight, clientHeight } = document.documentElement;
            if (scrollTop + clientHeight >= scrollHeight - SCROLL_THRESHOLD) {
                if (!isRemain || isLoading) {
                    return;
                }
                onLoading(true);
                onLoadMoreData();
            }
        }, 20);

        window.addEventListener('scroll', handleScroll);

        return () => {
            window.removeEventListener('scroll', handleScroll);
            handleScroll.cancel();
        };
    }, [isRemain]);

    return (
        <div className="flex flex-col min-h-[70vh]">
            <div className="flex flex-col gap-7 mb-6">
                <div className="flex gap-[20px]">
                    <Button
                        variant="text"
                        startIcon={<MdAdd className="w-4 h-4" />}
                        endIcon={isLooked && <LookIcon className="w-4 h-4" />}
                        className={classNames(
                            'flex items-center mb-3 text-white bg-[#1976D2] -ml-1.5 normal-case w-[120px]',
                            {
                                disable: isLooked,
                            }
                        )}
                        onClick={() => !isLooked && setIsOpenAddSubFolder(true)}
                    >
                        フォルダ
                    </Button>
                </div>
                <div className="flex gap-5 overflow-x-auto w-full">
                    <FolderItem
                        item={{
                            id: '',
                            name: ' デフォルト',
                        }}
                        folder={folder}
                        onChange={() => onChangeFolder(null)}
                    />
                    {subFolders?.length > 0 &&
                        subFolders.map((item, index) => {
                            return <FolderItem key={index} item={item} folder={folder} onChange={onChangeFolder} />;
                        })}
                </div>
                <Button
                    variant="outlined"
                    startIcon={<MdAdd className="w-4 h-4" />}
                    endIcon={isContentLooked && <LookIcon className="w-4 h-4" />}
                    onClick={handleContentCreate}
                    className={classNames('text-white bg-[#1976D2] normal-case w-[120px]', {
                        disable: isContentLooked,
                    })}
                >
                    コース
                </Button>
                {loading && <LinearProgress className="mb-3" />}
                {!loading && contents?.length > 0 && (
                    <div className="grid grid-cols-4 md:grid-cols-6 xl:grid-cols-8 2xl:grid-cols-12 gap-y-8 gap-x-14 h-full overflow-auto">
                        {contents?.map((item) => {
                            return (
                                <div
                                    key={item.id}
                                    className="col-span-2 h-52 w-full bg-[#E5F1FF] rounded-md border overflow-hidden flex justify-center cursor-pointer relative"
                                >
                                    <img
                                        onClick={() => router.push(`/contents/${item.id}`)}
                                        className={
                                            item?.thumbnail
                                                ? 'w-full h-full object-cover'
                                                : 'w-full h-full object-contain'
                                        }
                                        src={item.thumbnail || '/icons/no-image-frees.png'}
                                        alt="content-image"
                                    />
                                    <IconButton
                                        className="w-[25px] h-[25px] bg-white absolute top-1 right-1 group"
                                        onClick={() => {
                                            setOpen(true);
                                            setContentId(item.id);
                                        }}
                                    >
                                        <DeleteForeverIcon
                                            fontSize="small"
                                            className="text-gray-200 transition-300 cursor-pointer group-hover:text-red-500"
                                        />
                                    </IconButton>
                                </div>
                            );
                        })}
                    </div>
                )}
                {!loading && contents?.length === 0 && (
                    <div className="flex items-center w-full justify-center text-black h-12 font-semibold">
                        コンテンツがございません。
                    </div>
                )}
            </div>
            <div className="absolute left-1/2 -translate-x-1/2 bottom-1 h-12">
                <div className="flex justify-center mx-auto mt-4">
                    {isLoading && <span className="text-gray-900 font-bold">読み込み中.....</span>}
                </div>
            </div>

            {open && (
                <DeleteConfirmModal
                    open={open}
                    onClose={() => setOpen(!open)}
                    onSubmit={handleDelete}
                    title="このコンテンツを削除してもよろしいですか？"
                />
            )}

            {isOpenAddSubFolder && (
                <AddSubFolderDialog
                    open={isOpenAddSubFolder}
                    setOpen={setIsOpenAddSubFolder}
                    isSubFolder={true}
                    parentId={parentId}
                    setFolders={setFolders}
                />
            )}
        </div>
    );
}

export default LayoutGrid;
