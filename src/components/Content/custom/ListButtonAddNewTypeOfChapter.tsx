import React, { useState } from 'react';
import { Button } from '@mui/material';
import MediaChapterDialog from '@src/components/Content/dialog/MediaChapterDialog';
import LinkChapterDialog from '@src/components/Content/dialog/LinkChapterDialog';
import VideoChapter from '@src/components/Content/dialog/VideoChapter';
import { PLAN_TYPES } from '@src/constants/plan';
import classNames from 'classnames';
import { useAppSelector } from '@src/redux/store';
import LookIcon from '@src/components/Icons/LookIcon';

const ListButton = [
    {
        id: 1,
        label: 'リンク',
        icon: '/icons/content/link.svg',
        type: 'link',
        permissions: [PLAN_TYPES.PRO, PLAN_TYPES.ENTERPRISE, PLAN_TYPES.ADMIN],
    },
    {
        id: 2,
        label: 'Youtube',
        icon: '/icons/content/youtube.svg',
        type: 'youtube',
        permissions: [PLAN_TYPES.FREE, PLAN_TYPES.PLUS, PLAN_TYPES.PRO, PLAN_TYPES.ENTERPRISE, PLAN_TYPES.ADMIN],
    },
    {
        id: 3,
        label: 'Vimeo',
        icon: '/icons/content/vimeo.svg',
        type: 'vimeo',
        permissions: [PLAN_TYPES.PLUS, PLAN_TYPES.PRO, PLAN_TYPES.ENTERPRISE, PLAN_TYPES.ADMIN],
    },
    {
        id: 4,
        label: 'スライド',
        icon: '/icons/content/slide.svg',
        type: 'slide',
        permissions: [PLAN_TYPES.PLUS, PLAN_TYPES.PRO, PLAN_TYPES.ENTERPRISE, PLAN_TYPES.ADMIN],
    },
    {
        id: 5,
        label: '動画',
        icon: '/icons/content/white_video_icon.svg',
        type: 'video',
        permissions: [PLAN_TYPES.PLUS, PLAN_TYPES.PRO, PLAN_TYPES.ENTERPRISE, PLAN_TYPES.ADMIN],
    },
];

type Props = {
    className?: string;
    maxIndex?: number;
    contentId?: string;
    isLink?: boolean;
};

function ListButtonAddNewTypeOfChapter({ className, maxIndex, contentId, isLink }: Props) {
    const [openYoutube, setOpenYoutube] = useState<boolean>(false);
    const [openVimeo, setOpenVimeo] = useState<boolean>(false);
    const [openSlide, setOpenSlide] = useState<boolean>(false);
    const [openLink, setOpenLink] = useState<boolean>(false);
    const [openVideo, setOpenVideo] = useState<boolean>(false);
    const studio = useAppSelector((state) => state.studioReducer.studio);

    const onClickButton = (item) => {
        if (!item.permissions.includes(studio?.plan)) return;
        switch (item.type) {
            case 'youtube':
                setOpenYoutube(true);
                break;
            case 'vimeo':
                setOpenVimeo(true);
                break;
            case 'slide':
                setOpenSlide(true);
                break;
            case 'link':
                setOpenLink(true);
                break;
            case 'video':
                setOpenVideo(true);
                break;
            default:
                break;
        }
    };
    return (
        <>
            {ListButton.map((item, index) => {
                if (isLink && item.type !== 'link') return null;
                if (!isLink && item.type === 'link') return null;
                return (
                    <Button
                        variant={'contained'}
                        key={index + item.type}
                        className={classNames('font-bold text-xs col-span-1 px-2 h-9', {
                            disable: !item.permissions.includes(studio?.plan),
                        })}
                        startIcon={<img src={item.icon} alt="icon" className="w-4 h-4" />}
                        endIcon={!item.permissions.includes(studio?.plan) && <LookIcon className="w-4 h-4" />}
                        onClick={() => onClickButton(item)}
                    >
                        <div className="flex items-center text-center">
                            <span>{item.label}</span>
                        </div>
                    </Button>
                );
            })}
            {!isLink && (
                <>
                    <MediaChapterDialog
                        open={openYoutube}
                        setOpen={setOpenYoutube}
                        type={'youtube'}
                        maxIndex={maxIndex}
                        contentId={contentId}
                        className="invisible"
                    />
                    <MediaChapterDialog
                        open={openVimeo}
                        setOpen={setOpenVimeo}
                        type={'vimeo'}
                        maxIndex={maxIndex}
                        contentId={contentId}
                        className="invisible"
                    />
                    <VideoChapter
                        open={openVideo}
                        setOpen={setOpenVideo}
                        maxIndex={maxIndex}
                        contentId={contentId}
                        className="invisible"
                    />
                    <LinkChapterDialog
                        open={openLink}
                        setOpen={setOpenLink}
                        type={'link'}
                        maxIndex={maxIndex}
                        contentId={contentId}
                        className="invisible"
                    />
                    <LinkChapterDialog
                        open={openSlide}
                        setOpen={setOpenSlide}
                        type={'slide'}
                        maxIndex={maxIndex}
                        contentId={contentId}
                        className="invisible"
                    />
                </>
            )}
        </>
    );
}

export default ListButtonAddNewTypeOfChapter;
