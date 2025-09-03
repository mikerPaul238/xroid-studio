import React, { useEffect, useMemo, useState } from 'react';
import MoreHorizIcon from '@mui/icons-material/MoreHoriz';
import { PurchaseSetting } from '@src/common/chapterPurchaseSetting';
import {
    copyDataChapter,
    deleteDataChapter,
    moveChapter,
    updateAiFeeChapter,
    updateDataChapter,
} from '@src/common/commonApis/chaptersApi';
import { toast } from 'react-toastify';
import { useRouter } from 'next/router';
import { Chapter, LinkAndSlideChapter, VimeoChapter, YoutubeChapter } from '@src/types/types';
import CircularProgress from '@mui/material/CircularProgress';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import VisibilityIcon from '@mui/icons-material/Visibility';
import { useContents } from '@src/hooks/useContents';
import MoveChapterModal from '@src/components/Chapter/Modals/MoveChapterModal';
import { Chip } from '@mui/material';
import LinkChapterDialog from '@src/components/Content/dialog/LinkChapterDialog';
import MediaChapterDialog from '@src/components/Content/dialog/MediaChapterDialog';
import VideoChapter from '@src/components/Content/dialog/VideoChapter';
import MenuAction from './Partials/MenuAction';
import classNames from 'classnames';
import { useDispatch } from 'react-redux';
import { setLoadingGlobal } from '@src/redux/features/loadingSlice';
import { Tag } from 'antd';
import { AI_FEE } from '@src/constants/chapter';
import { useAppSelector } from '@src/redux/store';
import { PLAN_TYPES } from '@src/constants/plan';
import openNewTab from '@src/utils/other/openNewTab';

type Props = {
    chapter: Chapter;
    contentId?: string;
    image?: string;
    name?: string;
    ticket?: boolean;
    banner?: boolean;
    date?: string;
    inContent?: boolean;
    onUpdateBanner?: () => void;
    handleDelete?: () => void;
    cube?: number;
    purchaseSetting: PurchaseSetting;
    onchangeCube?: () => void;
    hiddenAction?: boolean;
    isExtraChapter?: boolean;
    extraChapter?: YoutubeChapter | VimeoChapter | LinkAndSlideChapter;
};

function ChapterItem({
    image,
    contentId,
    name,
    ticket,
    banner,
    date,
    inContent,
    handleDelete,
    onUpdateBanner,
    cube,
    purchaseSetting,
    chapter,
    onchangeCube,
    hiddenAction = false,
    isExtraChapter = false,
    extraChapter,
}: Props) {
    const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);
    const [isHidden, setIsHidden] = useState<boolean>(true);
    const [loading, setLoading] = useState<boolean>(false);
    const { contents, loadingContentsData } = useContents();
    const router = useRouter();
    const content = contents?.find((item) => item.id === contentId);
    const [chapterIndex, setChapterIndex] = useState<number>(null);
    const [openExtraChapter, setOpenExtraChapter] = useState<boolean>(false);
    const [openLinkOrSlide, setOpenLinkOrSlide] = useState<boolean>(false);
    const [openVideo, setOpenVideo] = useState<boolean>(false);
    const _extraMediaChapter = extraChapter as VimeoChapter;
    const _extraLinkChapter = extraChapter as LinkAndSlideChapter;
    const dispatch = useDispatch();
    const [isCreator, setIsCreator] = useState(true);

    const studio = useAppSelector((state) => state.studioReducer.studio);

    const isEnterprise = useMemo(() => {
        return [PLAN_TYPES.ENTERPRISE].includes(studio?.plan);
    }, [studio]);

    const handleToggle = async () => {
        const isNewCreator = !isCreator;
        const feeValue = isNewCreator ? AI_FEE.CREATOR : AI_FEE.USER;
        await updateAiFeeChapter({
            contentId: contentId,
            chapterId: chapter.id,
            aiFee: feeValue,
        })
            .then(() => {
                setIsCreator(!isCreator);
            })
            .catch((error) => toast.error(error));
    };

    useEffect(() => {
        const aiFeeValue = chapter?.aiFee ?? AI_FEE.USER;
        const isNewCreator = aiFeeValue === AI_FEE.CREATOR ? true : false;
        setIsCreator(isNewCreator);
    }, [chapter?.aiFee]);

    useEffect(() => {
        if (!chapter?.isShowBanner) {
            setIsHidden(chapter?.isShowBanner);
            return;
        }
        setIsHidden(true);
    }, [chapter?.isShowBanner]);

    const handleOpen = (event: any) => {
        setAnchorEl(event.currentTarget);
    };

    const handleClose = () => {
        setAnchorEl(null);
    };

    const onOpenUpdateExtraChapter = () => {
        if (extraChapter?.extraChapterType === 'link') {
            setOpenLinkOrSlide(true);
            return;
        }
        if (extraChapter?.extraChapterType === 'slide') {
            setOpenLinkOrSlide(true);
            return;
        }
        if (extraChapter?.extraChapterType === 'youtube') {
            setOpenExtraChapter(true);
            return;
        }
        if (extraChapter?.extraChapterType === 'video') {
            setOpenVideo(true);
            return;
        }
    };

    const onUpdateChapter = (event, chapterId, folderId = '') => {
        if (isExtraChapter && ['youtube', 'vimeo'].includes(extraChapter?.extraChapterType)) {
            setOpenExtraChapter(true);
            return;
        }
        if (isExtraChapter && extraChapter?.extraChapterType === 'video') {
            setOpenVideo(true);
            return;
        }
        if (isExtraChapter && ['link', 'slide'].includes(extraChapter?.extraChapterType)) {
            setOpenLinkOrSlide(true);
            return;
        }
        event.preventDefault();
        let path = '';
        if (folderId) {
            path = `/contents/subFolder/${folderId}/subContent/${contentId}/${chapterId}`;
        } else {
            path = `/contents/${contentId}/${chapterId}`;
        }
        if (event.metaKey || event.ctrlKey) {
            return openNewTab(path);
        } else {
            return router.push(path);
        }
    };

    const onChangeChapterIndex = (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setChapterIndex(Number(event.target.value));
    };
    const onDeleteChapter = async () => {
        dispatch(setLoadingGlobal(true));
        await deleteDataChapter(chapter?.id)
            .then(() => {
                toast.success('チャプターを削除しました');
            })
            .catch((e) => {
                toast.error('チャプターを削除できませんでした');
            })
            .finally(() => {
                dispatch(setLoadingGlobal(false));
                setAnchorEl(null);
            });
    };

    const handleShowHiddenBanner = async () => {
        if (!chapter) return;
        const data = {
            ...chapter,
            isShowBanner: !chapter?.isShowBanner,
            isBanner: true,
        };
        setLoading(true);
        dispatch(setLoadingGlobal(true));

        await updateDataChapter(data)
            .then(() => {
                toast.error('チャプターに更新しました');
            })
            .catch((e) => {
                toast.error('チャプターを更新できませんでした');
            })
            .finally(() => {
                dispatch(setLoadingGlobal(false));
                setLoading(false);
                setAnchorEl(null);
            });
    };

    const handleCopyChapter = async () => {
        dispatch(setLoadingGlobal(true));
        await copyDataChapter(contentId, chapter?.id)
            .then(() => {
                toast.success('チャプターをコピーしました。');
            })
            .catch((e) => {
                toast.error('チャプターをコピーできませんでした。');
            })
            .finally(() => {
                dispatch(setLoadingGlobal(false));
                setAnchorEl(null);
            });
    };
    const handleMoverChapter = async (selectedContent) => {
        const data = {
            chapterId: chapter?.id,
            oldContentId: contentId,
            newContentId: selectedContent?.id,
            chapterIndex: chapterIndex || 1,
        };
        if (!chapterIndex) return toast.error('チャプターの位置を入力してください。');
        if (!selectedContent?.id) return toast.error('コンテンツを選択してください。');
        setLoading(true);
        dispatch(setLoadingGlobal(true));

        await moveChapter(data)
            .then(() => {
                toast.success('チャプターを移動しました。');
            })
            .catch((e) => {
                toast.error('チャプターを移動できませんでした。');
            })
            .finally(() => {
                dispatch(setLoadingGlobal(false));
                setLoading(false);
                setAnchorEl(null);
            });
    };
    const extraChapterImage = useMemo(() => {
        if (extraChapter?.extraChapterType === 'youtube') return '/icons/content/youtube.svg';
        if (extraChapter?.extraChapterType === 'vimeo') return '/icons/content/vimeo.svg';
        if (extraChapter?.extraChapterType === 'link') return '/icons/bg-link.svg';
        if (extraChapter?.extraChapterType === 'slide') return '/icons/content/slide.svg';
        if (extraChapter?.extraChapterType === 'video') return '/icons/content/black_video_icon.svg';
        return '';
    }, [extraChapter.extraChapterType]);

    const purchasePreview = useMemo(() => {
        const checkSttExtraChapter =
            extraChapter?.extraChapterType === 'youtube' ||
            (isExtraChapter && !_extraMediaChapter.isSettingCube) ||
            (isExtraChapter && !_extraLinkChapter.isSettingCube);
        if (purchaseSetting?.changed === true) {
            if (checkSttExtraChapter) return null;
            if (purchaseSetting?.listChanged.includes(chapter.id) && cube)
                return {
                    src: '/icons/content/billingType.svg',
                    value: cube,
                };
        } else {
            if (cube)
                return {
                    src: '/icons/content/billingType.svg',
                    value: cube,
                };
        }
        if (purchaseSetting) {
            if (checkSttExtraChapter) return null;
            if (purchaseSetting.waitForFree)
                return {
                    src: '/icons/content/waitForFree.svg',
                };
            if (purchaseSetting.purchaseRequired) {
                if (checkSttExtraChapter) return null;
                return {
                    src: '/icons/content/billingType.svg',
                    value: purchaseSetting.energyCube,
                };
            }
            if (!purchaseSetting.purchaseRequired) if (checkSttExtraChapter) return null;
            return {
                src: '/icons/content/free.svg',
                value: null,
            };
        }
        return null;
    }, [
        cube,
        purchaseSetting,
        extraChapter?.extraChapterType,
        _extraMediaChapter.isSettingCube,
        _extraLinkChapter.isSettingCube,
    ]);

    let path = window.location.pathname.split('/');
    let findFolderId = path.find((e) => e.includes('folder_'));
    let folderId = '';
    if (findFolderId) folderId = findFolderId;

    if (banner)
        return (
            <div className={'relative'}>
                {ticket && isHidden && (
                    <div
                        className={
                            'bg-[#E0E0E0] h-4 w-6 rounded flex m-auto justify-items-center absolute right-3 top-0'
                        }
                    >
                        <MoreHorizIcon className={'mt-1'} onClick={handleOpen} />
                        <MoveChapterModal
                            chapter={chapter}
                            handleClose={handleClose}
                            handleCopyChapter={handleCopyChapter}
                            onUpdateBanner={onUpdateBanner}
                            folderId={folderId}
                            handleDelete={handleDelete}
                            content={content}
                            setAnchorEl={setAnchorEl}
                            onDeleteChapter={onDeleteChapter}
                            anchorEl={anchorEl}
                            handleMoverChapter={(selectedContent) => handleMoverChapter(selectedContent)}
                            isChapter={false}
                            loading={loading}
                            setChapterIndex={setChapterIndex}
                            chapterIndex={chapterIndex}
                            onChangeChapterIndex={onChangeChapterIndex}
                        />
                    </div>
                )}
                <div>
                    <img
                        className={`w-full aspect-[1080/200] object-cover px-3 rounded-md cursor-pointer ${
                            isHidden ? '' : 'opacity-40'
                        }`}
                        src={image}
                        alt="checkout-icon"
                        onClick={onUpdateBanner}
                    />
                    {loading && (
                        <CircularProgress size={30} className={'absolute top-[30px] right-[11px]'} color="inherit" />
                    )}
                </div>

                {isHidden ? (
                    <div className="absolute top-[30px] right-[12px]">
                        <VisibilityIcon
                            aria-disabled={loading}
                            className={'text-[#E0E0E0] text-[28px]'}
                            onClick={handleShowHiddenBanner}
                            fontSize="inherit"
                        />
                    </div>
                ) : (
                    <div className={'absolute top-[30px] right-[12px]'}>
                        <VisibilityOffIcon
                            aria-disabled={loading}
                            className={'text-[#E0E0E0] text-[28px]'}
                            onClick={handleShowHiddenBanner}
                            fontSize="inherit"
                        />
                    </div>
                )}
            </div>
        );

    return (
        <div className={'flex px-3 justify-items-center items-center relative'}>
            {!hiddenAction && ticket && (
                <div className={'h-4 w-6 rounded flex m-auto justify-items-center absolute right-6 top-[-13px] z-20'}>
                    <MenuAction
                        chapter={chapter}
                        handleClose={handleClose}
                        handleCopyChapter={handleCopyChapter}
                        onUpdateChapter={isExtraChapter ? onOpenUpdateExtraChapter : onUpdateChapter}
                        folderId={folderId}
                        handleDelete={handleDelete}
                        content={content}
                        onDeleteChapter={onDeleteChapter}
                        handleMoverChapter={(selectedContent) => handleMoverChapter(selectedContent)}
                        setChapterIndex={setChapterIndex}
                        loading={loading}
                        chapterIndex={chapterIndex}
                        onChangeChapterIndex={onChangeChapterIndex}
                    />
                </div>
            )}
            <div className="bg-[#F5F7FB] w-full text-black cursor-pointer z-10 aspect-[1080/200]">
                <a onClick={(event) => onUpdateChapter(event, chapter?.id, folderId)}>
                    <div className="flex gap-2 items-center justify-between w-full aspect-[1080/200]">
                        <div className="flex flex-1 flex-row items-center gap-2 w-full max-w-[62%]">
                            <img
                                className={
                                    image === '/icons/no-image-frees.png'
                                        ? 'object-contain rounded-md'
                                        : 'object-cover rounded-md'
                                }
                                src={image}
                                alt="chapter-image"
                                height={'100%'}
                                width={'50px'}
                            />
                            <div className={'flex flex-col gap-1 pb-[1px] w-full'}>
                                <span className=" text-[14px] font-medium truncate max-w-[80px] 3xl:max-w-[110px]">
                                    {name}
                                </span>
                                {chapter?.chapterType === 'createURoid' && (
                                    <Chip
                                        label="Uroid"
                                        color="error"
                                        variant={'outlined'}
                                        size={'small'}
                                        className={'max-w-fit text-black bg-pink-200'}
                                    />
                                )}
                                {extraChapterImage && (
                                    <img
                                        src={extraChapterImage}
                                        alt="extra"
                                        className={`${extraChapterImage === '/icons/content/slide.svg' ? 'w-5' : 'w-6'}`}
                                    />
                                )}
                            </div>
                        </div>
                        {!isEnterprise && (
                            <div
                                className={classNames('flex flex-col cursor-pointer pt-3', {
                                    'my-2': purchasePreview?.value,
                                })}
                            >
                                {purchasePreview && (
                                    <div
                                        className={'flex items-center justify-center gap-0.5 -mr-7 my-1'}
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            e.preventDefault();
                                            onchangeCube?.();
                                        }}
                                    >
                                        {purchasePreview?.src && (
                                            <img
                                                className={classNames('w-[22px]', {
                                                    'mr-1': purchasePreview.value !== null,
                                                    'mr-2': purchasePreview.value == null,
                                                })}
                                                src={purchasePreview.src}
                                                alt="無料"
                                            />
                                        )}
                                        {purchasePreview?.value && (
                                            <div className="text-xs font-bold">{purchasePreview.value}</div>
                                        )}
                                    </div>
                                )}

                                <div className="flex items-center justify-center m-1">
                                    <label className="text-[9px] mr-1">AI料金</label>
                                    {isCreator ? (
                                        <Tag
                                            className="w-[55px] flex items-center justify-center"
                                            color="warning"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleToggle();
                                            }}
                                        >
                                            {AI_FEE.CREATOR}
                                        </Tag>
                                    ) : (
                                        <Tag
                                            color="default"
                                            className="w-[55px] flex items-center justify-center"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleToggle();
                                            }}
                                        >
                                            {AI_FEE.USER}
                                        </Tag>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                </a>
                <MoveChapterModal
                    chapter={chapter}
                    handleClose={handleClose}
                    handleCopyChapter={handleCopyChapter}
                    onUpdateChapter={isExtraChapter ? onOpenUpdateExtraChapter : onUpdateChapter}
                    folderId={folderId}
                    handleDelete={handleDelete}
                    content={content}
                    onDeleteChapter={onDeleteChapter}
                    handleMoverChapter={(selectedContent) => handleMoverChapter(selectedContent)}
                    anchorEl={anchorEl}
                    setAnchorEl={setAnchorEl}
                    setChapterIndex={setChapterIndex}
                    loading={loading}
                    chapterIndex={chapterIndex}
                    onChangeChapterIndex={onChangeChapterIndex}
                />
                <div className={'flex justify-end items-center text-[14px] mr-1'}>
                    {inContent && date && <div className={'w-2 h-2 bg-green-500 rounded-full mr-1'} />}
                    {date}
                </div>
            </div>
            {openExtraChapter && extraChapter && (
                <MediaChapterDialog
                    open={openExtraChapter}
                    setOpen={setOpenExtraChapter}
                    type={extraChapter?.extraChapterType}
                    maxIndex={chapter?.chapterIndex}
                    contentId={contentId}
                    extraChapter={chapter}
                />
            )}
            {openLinkOrSlide && extraChapter && (
                <LinkChapterDialog
                    open={openLinkOrSlide}
                    setOpen={setOpenLinkOrSlide}
                    type={extraChapter?.extraChapterType}
                    contentId={contentId}
                    maxIndex={chapter?.chapterIndex}
                    chapter={chapter}
                />
            )}
            {openVideo && extraChapter && (
                <VideoChapter
                    open={openVideo}
                    setOpen={setOpenVideo}
                    maxIndex={chapter?.chapterIndex}
                    contentId={contentId}
                    extraChapter={chapter}
                />
            )}
        </div>
    );
}

export default ChapterItem;
