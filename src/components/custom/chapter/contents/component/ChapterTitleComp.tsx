import React, { useMemo } from 'react';
import ArrowBackIosNewIcon from '@mui/icons-material/ArrowBackIosNew';
import ButtonAddImage from '@src/components/ButtonCustom/ButtonAddImage';
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos';
import { Chapter } from '@src/types/types';
import { useRouter } from 'next/router';
import { Content } from '@src/types/content';
import { useAtom, useSetAtom } from 'jotai';
import { chapterErrorAtom, clearChapterErrorAtom } from '@src/store/atom/chapterError.atom';
import { Input } from 'antd';
import { ChapterTypeComp } from './ChapterTypeComp';
import AddChapterModal from '../../Modal/AddChapterModal';
import { IoMdAddCircleOutline } from 'react-icons/io';
const { TextArea } = Input;

type props = {
    chapterId: string;
    chapter: Chapter;
    setChapter: React.Dispatch<React.SetStateAction<any>>;
    isDirtyChapter: boolean;
    setIsShowDialog: React.Dispatch<React.SetStateAction<boolean>>;
    setIsSwitch: React.Dispatch<React.SetStateAction<string>>;
    loadingImg: boolean;
    setLoadingImg: React.Dispatch<React.SetStateAction<boolean>>;
    chapters: Chapter[];
    switchChapter?: (type: string) => void;
    checkThumb?: boolean;
    contentData?: Content;
    handleChangeChapterType: (type: string) => void;
    oldChapter: Chapter;
    compareBlocks?: boolean;
};

function ChapterTitleComp({
    checkThumb,
    chapterId,
    chapter,
    setChapter,
    isDirtyChapter,
    setIsShowDialog,
    setIsSwitch,
    loadingImg,
    setLoadingImg,
    chapters,
    switchChapter,
    contentData,
    handleChangeChapterType,
    oldChapter,
    compareBlocks,
}: props) {
    const listOnlyChapter = chapters?.length ? chapters.filter((i) => !i.isBanner) : [];
    const router = useRouter();
    const contentId = router?.query?.contentId;
    const [chapterError] = useAtom(chapterErrorAtom);
    const clearChapterError = useSetAtom(clearChapterErrorAtom);
    const [openModal, setOpenModal] = React.useState<boolean>(false);

    const checkValidNextOrPrev = (type: string) => {
        const indexOnActiveChapter = listOnlyChapter?.findIndex((item) => item.id === chapterId);

        if (type === 'prev' && indexOnActiveChapter > 0) {
            return true;
        } else if (type === 'next' && indexOnActiveChapter < listOnlyChapter?.length - 1) {
            return true;
        }
        return false;
    };
    const checkOpenModal = (type: string) => {
        const indexOnActiveChapter = listOnlyChapter?.findIndex((item) => item.id == chapterId);
        if (type === 'next' && indexOnActiveChapter > listOnlyChapter?.length - 2) setOpenModal(true);
    };

    const indexOnActiveChapter = useMemo(() => {
        if (listOnlyChapter?.length == 0) return null;
        const item = listOnlyChapter?.find((i: any) => i?.id === chapterId);
        if (item) {
            return item?.chapterIndex;
        }
        return null;
    }, [listOnlyChapter, chapterId]);

    return (
        <div className="flex flex-col gap-3 justify-center">
            <div className="flex gap-3 items-center">
                <div
                    className="flex items-center justify-center"
                    onClick={() => {
                        if (isDirtyChapter) setIsShowDialog(true);
                        else router.push(`/contents/${contentId}`);
                    }}
                >
                    <img
                        src={contentData?.thumbnail || '/icons/no-image-frees.png'}
                        alt={''}
                        className="rounded rounded w-[100px] h-auto cursor-pointer"
                    />
                </div>
                <div className="text-base break-all">{contentData?.title}</div>
            </div>

            <div className={'flex items-center'}>
                {chapterId !== 'createChapter' && (
                    <ArrowBackIosNewIcon
                        onClick={() => {
                            if (compareBlocks) {
                                setIsSwitch('prev');
                                switchChapter('prev');
                            } else {
                                setIsShowDialog(true);
                                setIsSwitch('prev');
                            }
                        }}
                        className={`text-gray-500 ${indexOnActiveChapter > 0 ? 'hover:cursor-pointer text-blue-500' : ''}`}
                    />
                )}
                <div className={'flex items-center shadow h-12'}>
                    <ButtonAddImage
                        loading={loadingImg}
                        setLoading={setLoadingImg}
                        previewUrl={chapter?.thumbnail}
                        setChapter={setChapter}
                        sizeDefault={'w-7 h-7'}
                        size={'h-10'}
                        className={`bg-[#DAE7F6] rounded-none text-gray-500 -mr-2 z-20 ${checkValidNextOrPrev('prev') ? 'hover:cursor-pointer text-blue-500' : ''}
              ${checkThumb && 'border-red-500 border-2 border-solid'}`}
                    />
                    <Input
                        placeholder="チャプタータイトル"
                        size="large"
                        onChange={(e) => {
                            const title = e.target.value;
                            setChapter({ title });
                            if (title.trim().length > 0) {
                                clearChapterError('title');
                            }
                        }}
                        value={chapter?.title}
                        status={Boolean(chapterError?.title) ? 'error' : ''}
                    />
                </div>
                {chapterId !== 'createChapter' &&
                    (checkValidNextOrPrev('next') ? (
                        <ArrowForwardIosIcon
                            onClick={() => {
                                if (compareBlocks) {
                                    setIsSwitch('next');
                                    switchChapter('next');
                                } else {
                                    checkOpenModal('next');
                                    setIsSwitch('next');
                                    setIsShowDialog(true);
                                }
                            }}
                            className="hover:cursor-pointer text-blue-500"
                        />
                    ) : (
                        <div>
                            <IoMdAddCircleOutline
                                onClick={() => {
                                    if (compareBlocks) {
                                        checkOpenModal('next');
                                    } else {
                                        checkOpenModal('next');
                                        setIsSwitch('next');
                                        setIsShowDialog(true);
                                    }
                                }}
                                className="hover:cursor-pointer text-blue-500 h-[25px] w-[25px] mt-[5px] ml-[2px]"
                            />
                        </div>
                    ))}
            </div>
            <TextArea
                placeholder="チャプター説明"
                className="mb-2 max-w-[335px]"
                autoSize={{ minRows: 2, maxRows: 5 }}
                showCount
                maxLength={100}
                onChange={(e) => {
                    if (e.target.value.length <= 100) setChapter({ description: e.target.value });
                }}
                value={chapter?.description}
            />
            <ChapterTypeComp
                chapter={chapter}
                oldChapter={oldChapter}
                handleChangeChapterType={handleChangeChapterType}
            />
            {openModal && (
                <AddChapterModal
                    contentId={contentData?.id}
                    chapters={chapters}
                    open={openModal}
                    onClose={() => setOpenModal(false)}
                />
            )}
        </div>
    );
}

export default ChapterTitleComp;
