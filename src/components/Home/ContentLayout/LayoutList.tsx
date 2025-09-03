import React, { Dispatch, SetStateAction, useEffect, useMemo, useState } from 'react';
import Chapter from '@src/components/Chapter';
import { Content } from '@src/types/content';
import FolderIcon from '@src/common/data/svgData/folder-open-icon.svg';
import ActionSubFolder from '@src/components/Home/Partials/ActionSubFolder';
import { useRouter } from 'next/router';
import { Button } from '@mui/material';
import AddSubFolderDialog from '@src/components/Home/Modals/AddSubFolderDialog';
import LinearProgress from '@mui/material/LinearProgress';
import { useSetAtom } from 'jotai';
import { foldersAtom } from '@src/store/atom/folders.atom';
import classNames from 'classnames';
import { useAppSelector } from '@src/redux/store';
import { CONTENT_FREE_MAX_COUNT, PLAN_TYPES } from '@src/constants/plan';
import LookIcon from '@src/components/Icons/LookIcon';
import { MdAdd } from 'react-icons/md';
import { setFocus } from '@src/redux/features/focusInputSlice';
import { useDispatch } from 'react-redux';
import { setFolderId } from '@src/redux/features/folderIdSlice';

type Props = {
    data: Content[];
    countContent?: number;
    page: number;
    setPage: Dispatch<SetStateAction<number>>;
    previousPage?: (boolean?) => void;
    nextPage?: () => void;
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

function LayoutList({
    isSubFolder,
    data,
    countContent,
    page,
    subFolders,
    parentId,
    loading = false,
    folder,
    onChangeFolder,
    onLoadMoreData,
    isLoading,
    onLoading,
}: Props) {
    const router = useRouter();
    const [open, setOpen] = useState(false);
    const setFolders = useSetAtom(foldersAtom);
    const [isRemain, setIsRemain] = useState(false);

    const studio = useAppSelector((state) => state.studioReducer.studio);

    const isLooked = useMemo(() => {
        return [PLAN_TYPES.FREE].includes(studio?.plan);
    }, [studio]);
    const dispatch = useDispatch();
    const isContentLooked = useMemo(() => {
        if (![PLAN_TYPES.FREE].includes(studio?.plan)) return false;
        return [PLAN_TYPES.FREE].includes(studio?.plan) && studio?.contentCount >= CONTENT_FREE_MAX_COUNT;
    }, [studio]);

    const handleContentCreate = () => {
        if (isContentLooked) return;
        router.push(`${!folder ? '/contents/create' : `/contents/subFolder/${folder}/create/`}`);
    };

    useEffect(() => {
        if (data?.length >= countContent) {
            setIsRemain(false);
            return;
        }
        setIsRemain(true);
    }, [countContent, data?.length]);

    return (
        <div className="flex gap-x-4 h-[calc(100vh-175px)] overflow-hidden mt-5">
            {open && (
                <AddSubFolderDialog
                    open={open}
                    setOpen={setOpen}
                    isSubFolder={true}
                    parentId={parentId}
                    setFolders={setFolders}
                />
            )}
            <div className="flex flex-col items-start w-56 max-h-[calc(100vh-175px)]">
                <Button
                    variant="outlined"
                    onClick={() => !isLooked && setOpen(true)}
                    startIcon={<MdAdd className="w-4 h-4" />}
                    endIcon={isLooked && <LookIcon className="w-4 h-4" />}
                    className={classNames('text-white bg-[#1976D2] normal-case', {
                        disable: isLooked,
                    })}
                >
                    フォルダ
                </Button>
                <div className="relative flex flex-col flex-1 w-full gap-y-2 mt-2">
                    <div className="absolute top-0 bottom-0 left-0 right-0 overflow-hidden overflow-y-auto">
                        <div
                            className={classNames(
                                {
                                    'bg-[#dbeafe]': folder == null,
                                },
                                'flex gap-x-3 hover:bg-[#dbeafe] cursor-pointer transition-all items-center'
                            )}
                        >
                            <Button
                                className="flex items-center justify-start flex-1 gap-3 text-black hover:bg-transparent"
                                onClick={() => {
                                    onChangeFolder(null);
                                    dispatch(setFolderId(null));
                                }}
                            >
                                <FolderIcon fill={folder === null ? '#1976D2' : 'gray'} width={20} height={20} />
                                <span
                                    className={classNames('line-clamp-1 text-[14px]', {
                                        'text-[#1976D2]': folder === null,
                                    })}
                                >
                                    デフォルト
                                </span>
                            </Button>
                        </div>
                        {subFolders?.length > 0 &&
                            subFolders.map((item) => {
                                const isActive = folder === item.id;
                                return (
                                    <div
                                        key={item.id}
                                        onClick={() => {
                                            onChangeFolder(item?.id);
                                            dispatch(setFolderId(item?.id));
                                        }}
                                        className={classNames(
                                            'flex gap-x-3 hover:bg-[#dbeafe] cursor-pointer transition-all items-center',
                                            {
                                                'bg-[#dbeafe]': isActive,
                                            }
                                        )}
                                    >
                                        <Button className="flex items-center justify-start flex-1 gap-3 text-black hover:bg-transparent">
                                            <FolderIcon fill={isActive ? '#1976D2' : 'gray'} width={20} height={20} />
                                            <span
                                                className={classNames('line-clamp-1 text-[14px]', {
                                                    'text-[#1976D2]': isActive,
                                                })}
                                            >
                                                {item.name}
                                            </span>
                                        </Button>
                                        <ActionSubFolder
                                            subFolder={item}
                                            className="min-w-0 px-3 hover:bg-transparent"
                                        />
                                    </div>
                                );
                            })}
                    </div>
                </div>
            </div>

            <div className="flex flex-col items-start flex-1">
                <div className="flex w-full mb-2">
                    <div className="justify-start w-full ">
                        <Button
                            variant="outlined"
                            startIcon={<MdAdd className="w-4 h-4" />}
                            endIcon={isContentLooked && <LookIcon className="w-4 h-4" />}
                            className={classNames('text-white bg-[#1976D2] normal-case', {
                                disable: isContentLooked,
                            })}
                            onClick={handleContentCreate}
                        >
                            コース
                        </Button>
                    </div>
                    <span className="justify-end text-center !w-[70px] text-sm">{countContent || 0} 件</span>
                </div>
                {loading && (data === null || data?.length > 0) && <LinearProgress className={`mb-3`} />}
                {!loading && data?.length > 0 && (
                    <>
                        <Chapter
                            className=""
                            onLoading={onLoading}
                            isRemain={isRemain}
                            onLoadMoreData={onLoadMoreData}
                            isLoading={isLoading}
                            contentData={data}
                            isSubFolder={isSubFolder}
                            page={page}
                        />
                        <div className="flex justify-center mx-auto mt-4">
                            {isLoading && <span className="text-gray-900 font-bold">読み込み中.....</span>}
                        </div>
                    </>
                )}
                {!loading && data?.length === 0 && (
                    <div className="flex items-center justify-center w-full font-semibold">
                        コンテンツがございません。
                    </div>
                )}
            </div>
        </div>
    );
}

export default LayoutList;
