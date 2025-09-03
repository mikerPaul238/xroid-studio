import ArrowBackIosNewIcon from '@mui/icons-material/ArrowBackIosNew';
import Modal from '@src/components/custom/Modal';
import { useContentsByFolderId } from '@src/hooks/useContentsByFolderId';
import { foldersAtom } from '@src/store/atom/folders.atom';
import { selectedFolderAtom } from '@src/store/atom/selectedFolder.atom';
import { Content, ListFoldersProps } from '@src/types/content';
import { Folder } from '@src/types/folders';
import { Chapter } from '@src/types/types';
import { Divider } from 'antd';
import { useAtom } from 'jotai';
import { toNumber } from 'lodash';
import React, { useEffect, useRef, useState } from 'react';
import { TitleModal } from '../Modals/TitleModal';
import MenuActionCommon from '../../Common/Partials/MenuAction';
import DeleteModel from '../Modals/DeleteModal';

type Props = {
    handleClose: () => void;
    handleCopyChapter?: () => void;
    onUpdateChapter?: (
        event: any, //React.MouseEvent<HTMLImageElement, MouseEvent>,
        chapterId?: string,
        folderId?: string,
        chapter?: any
    ) => void;
    chapter: Chapter;
    folderId: string;
    handleDelete?: () => void;
    content?: Content;
    onDeleteChapter?: () => void;
    isChapter?: boolean;
    onUpdateBanner?: () => void;
    setChapterIndex?: React.Dispatch<React.SetStateAction<number>>;
    loading?: boolean;
    handleMoverChapter?: (selectedContent: Content) => void;
    chapterIndex?: number;
    onChangeChapterIndex?: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
};

const MenuAction = ({
    handleCopyChapter,
    onUpdateChapter,
    chapter,
    folderId,
    handleDelete,
    content,
    onDeleteChapter,
    isChapter = true,
    chapterIndex,
    onUpdateBanner,
    setChapterIndex,
    loading = false,
    handleMoverChapter,
    onChangeChapterIndex,
}: Props) => {
    const inputRef = useRef(null);
    const [isDelete, setIsDelete] = useState<boolean>(false);
    const [openSelectContent, setOpenSelectContent] = useState<boolean>(false);
    const [moveToFolder, setMoveToFolder] = useState<Folder>(null);
    const [searchFoldersData, setSearchFoldersData] = useState<Folder[]>([]);
    const [selectedFolder] = useAtom(selectedFolderAtom);
    const [error, setError] = useState<boolean>(false);
    const [folders] = useAtom(foldersAtom);
    const [listFolders, setListFolders] = useState<ListFoldersProps[]>([]);
    const [openFolder, setOpenFolder] = useState<number>(0);
    const { contents, loading: isContentLoading } = useContentsByFolderId(listFolders[openFolder - 1]?.id);
    const [selectedContent, setSelectedContent] = useState<Content>(null);
    const [searchContents, setSearchContents] = useState<Content[]>([]);
    const onCloseModal = () => {
        setOpenFolder(0);
        setOpenSelectContent(false);
        setSelectedContent(null);
        setMoveToFolder(null);
        setListFolders([]);
        setChapterIndex(null);
    };
    useEffect(() => {
        setSearchContents(contents);
    }, [contents]);

    const handleSelectedFolder = (numberNext?: number, folder?: Folder) => {
        if (folder) {
            listFolders.push({
                id: folder.id,
                name: folder.name,
                index: numberNext,
            });
            setListFolders(listFolders);
        } else {
            let newArr = listFolders.filter((it) => it.index !== numberNext + 1);
            setListFolders(newArr);
        }
        if (numberNext === 0) {
            const foldersData = folders?.filter((f) => !f?.parentId);
            setSearchFoldersData(foldersData);
        } else if (numberNext === 1) {
            const foldersData = folders?.filter(
                (f) => f?.parentId && (f.parentId === moveToFolder?.id || f.parentId === listFolders[0]?.id)
            );
            setSearchFoldersData(foldersData);
            setSearchContents(contents);
        } else {
            setSearchContents(contents);
        }
    };

    const onSearch = (item?: string) => {
        if (openFolder === 0) {
            const foldersData = folders?.filter((f) => !f?.parentId);
            const data = foldersData?.filter((f) => f?.name.toLowerCase().includes(item?.toLowerCase()));
            if (!item) setSearchFoldersData(foldersData);
            else setSearchFoldersData(data);
        } else if (openFolder === 1) {
            const foldersData = folders?.filter((f) => f?.parentId && f.parentId === selectedFolder.id);
            const data = foldersData?.filter((f) => f?.name.toLowerCase().includes(item?.toLowerCase()));
            if (!item) setSearchFoldersData(foldersData);
            else setSearchFoldersData(data);

            const contentsData = contents?.filter((f) => f?.title.toLowerCase().includes(item?.toLowerCase()));
            if (!item) setSearchContents(contents);
            else setSearchContents(contentsData);
        } else {
            const contentsData = contents?.filter((f) => f?.title.toLowerCase().includes(item?.toLowerCase()));
            if (!item) setSearchContents(contents);
            else setSearchContents(contentsData);
        }
    };
    const renderDeleteChapter = () => {
        return (
            <div className={'flex flex-col w-full'}>
                <span
                    className={'pb-5 text-[18px]'}
                >{`${isChapter ? 'このチャプター' : 'のこバナー'}を削除してもよろしいですか？`}</span>
                <div className={'bg-[#F5F7FB] rounded'}>
                    {isChapter ? (
                        <div className={'flex text-center gap-4'}>
                            <img
                                src={chapter?.thumbnail ? chapter?.thumbnail : '/icons/no-image-frees.png'}
                                alt={'thumb'}
                                className={'w-[50px] h-[70px] rounded'}
                            />
                            <span className={'my-auto max-w-3/4 text-wrap'}>{chapter.title}</span>
                        </div>
                    ) : (
                        <div>
                            <img src={chapter?.thumbnail} alt={'thumb'} className={'w-full h-[50px] object-cover'} />
                        </div>
                    )}
                </div>
            </div>
        );
    };

    const EllipsisMenu = (
        <div className="flex flex-col w-full text-center">
            <span
                className="w-full cursor-pointer hover:text-blue-500"
                onClick={() => {
                    setError(false);
                    setOpenSelectContent(true);
                }}
            >
                移動する
            </span>
            <Divider className="border-t-1 border-gray-200 my-[3px]" />
            <span
                className="w-full cursor-pointer hover:text-blue-500"
                onClick={(event) => {
                    {
                        /* @ts-ignore */
                    }
                    `${isChapter ? onUpdateChapter(event, chapter?.id, folderId, chapter) : onUpdateBanner()}`;
                }}
            >
                編集する
            </span>
            <Divider className="border-t-1 border-gray-200 my-[3px]" />
            <span className="w-full cursor-pointer hover:text-blue-500" onClick={handleCopyChapter}>
                コピーする
            </span>
            <Divider className="border-t-1 border-gray-200 my-[3px]" />
            <span className="w-full cursor-pointer hover:text-blue-500" onClick={() => setIsDelete(true)}>
                削除する
            </span>
        </div>
    );
    const handleDeleteAction = () => {
        if (handleDelete) {
            handleDelete();
        } else {
            onDeleteChapter();
        }
        setIsDelete(false);
    };

    return (
        <>
            <MenuActionCommon
                onMove={() => {
                    setError(false);
                    setOpenSelectContent(true);
                }}
                onEdit={(event) => {
                    {
                        /* @ts-ignore */
                    }
                    `${isChapter ? onUpdateChapter(event, chapter?.id, folderId, chapter) : onUpdateBanner()}`;
                }}
                onCopy={handleCopyChapter}
                onDelete={() => setIsDelete(true)}
            />
            {isDelete && (
                <DeleteModel
                    label={renderDeleteChapter()}
                    isOpen={isDelete}
                    onClose={() => setIsDelete(!isDelete)}
                    onSubmit={handleDeleteAction}
                />
            )}
            <Modal
                open={openSelectContent}
                titlePosition={'center'}
                setOpen={setOpenSelectContent}
                isDisabled={loading}
                title={
                    <TitleModal
                        chapter={chapter}
                        selectedFolder={selectedFolder}
                        content={content}
                        moveToFolder={moveToFolder}
                        onSearch={(item) => onSearch(item)}
                        onChangeChapterIndex={(e) => {
                            setChapterIndex(toNumber(e.target.value));
                            if (toNumber(e.target.value) >= 1) setError(false);
                            onChangeChapterIndex(e);
                        }}
                        selectedContent={selectedContent}
                        listFolders={listFolders}
                        inputRef={inputRef}
                        onBack={() => {
                            setOpenFolder(openFolder - 1);
                            handleSelectedFolder(openFolder - 1);
                            setSelectedContent(null);
                            setMoveToFolder(null);
                            setError(false);
                        }}
                        error={error}
                        chapterIndex={chapterIndex}
                        disable={Boolean(openFolder)}
                    />
                }
                handleClose={() => onCloseModal()}
                btnSubmit={`${openFolder ? '移動' : '続く'}`}
                onSubmit={() => {
                    if (moveToFolder && !openFolder && !selectedContent) {
                        setOpenFolder(1);
                        return;
                    }
                    if (!chapterIndex) {
                        setError(true);
                    } else {
                        setError(false);
                    }
                    handleMoverChapter(selectedContent);
                }}
                actionPosition={'center'}
            >
                <div className={'rounded-md h-[60vh] bg-[#F5F7FB] mx-auto overflow-y-auto'}>
                    {searchFoldersData &&
                        openFolder <= 1 &&
                        searchFoldersData?.map((item) => {
                            return (
                                <div
                                    key={item.id}
                                    className={`flex mb-1 px-3 py-1 items-center gap-5 cursor-pointer relative ${
                                        item.id === moveToFolder?.id ? 'bg-[#DAE7F6] rounded' : ''
                                    }`}
                                    onClick={() => {
                                        setMoveToFolder(item);
                                        setSelectedContent(null);
                                    }}
                                    onDoubleClick={() => {
                                        setOpenFolder(openFolder + 1);
                                        setMoveToFolder(null);
                                        handleSelectedFolder(openFolder + 1, item);
                                    }}
                                >
                                    <img
                                        src={`${item.id === moveToFolder?.id ? '/icons/folder.svg' : '/icons/unselectedFolder.svg'}`}
                                        alt="content-image"
                                    />
                                    <span
                                        className={`${item.id === moveToFolder?.id ? 'text-blue-500' : ''} max-w-[70%] truncate`}
                                    >
                                        {item?.name}
                                    </span>
                                    <div
                                        className={'absolute top-1 my-1/2 translate-y-1/2 right-3 flex justify-center'}
                                    >
                                        {item.id === moveToFolder?.id && (
                                            <ArrowBackIosNewIcon
                                                fontSize={'small'}
                                                onClick={() => {
                                                    setOpenFolder(openFolder + 1);
                                                    setMoveToFolder(null);
                                                    handleSelectedFolder(openFolder + 1, item);
                                                }}
                                                color={'primary'}
                                                className={'rotate-180'}
                                            />
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    {searchContents &&
                        openFolder >= 1 &&
                        searchContents?.map((item) => {
                            return (
                                <div
                                    key={item.id}
                                    className={`flex mb-1 px-3 py-1 items-center gap-5 cursor-pointer ${
                                        item.id === selectedContent?.id ? 'bg-[#DAE7F6] rounded' : ''
                                    }`}
                                    onClick={(e) => {
                                        setSelectedContent(item);
                                        setMoveToFolder(null);
                                        inputRef?.current?.focus();
                                    }}
                                >
                                    <img
                                        className={'w-[50px] h-[70px] object-cover rounded-md mt-2'}
                                        src={item.thumbnail || '/icons/no-image-frees.png'}
                                        alt="content-image"
                                    />
                                    <span className={`${item.id === selectedContent?.id ? 'text-blue-500' : ''}`}>
                                        {item.title}
                                    </span>
                                </div>
                            );
                        })}
                </div>
            </Modal>
        </>
    );
};

export default MenuAction;
