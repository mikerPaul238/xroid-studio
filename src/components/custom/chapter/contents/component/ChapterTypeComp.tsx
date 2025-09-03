import Button from '@mui/material/Button';
import React from 'react';
import { CHAPTER_TYPES } from '@src/constants/chapter';
import { Chapter } from '@src/types/types';
import { useRouter } from 'next/router';
import classNames from 'classnames';
import LookIcon from '@src/components/Icons/LookIcon';
import { useAppSelector } from '@src/redux/store';

interface Props {
    chapter: Chapter;
    oldChapter: Chapter;
    handleChangeChapterType: (value: string) => void;
}

export const ChapterTypeComp = ({ chapter, oldChapter, handleChangeChapterType }: Props) => {
    const router = useRouter();
    const studio = useAppSelector((state) => state.studioReducer.studio);
    const isCreateURoid = router.query?.isCreateURoid;

    return (
        <div className="gap-1 flex flex-wrap">
            {CHAPTER_TYPES.map((c) => {
                const booleanType = chapter?.chapterType === 'createURoid' && oldChapter?.chapterType === 'createURoid';
                const booleanChapterId = router?.query?.createChapter === 'createChapter';
                const condition = (booleanType && !booleanChapterId) || isCreateURoid === 'true';
                return (
                    <Button
                        disabled={condition}
                        size={'small'}
                        variant="text"
                        sx={{ borderRadius: '5px', border: '1px solid #9B9B9B' }}
                        style={{
                            backgroundColor:
                                chapter?.chapterType === c.value ? '#90CAF9' : condition ? 'white' : 'white',
                            opacity:
                                chapter?.chapterType === c.value ? 1 : !c.permissions.includes(studio?.plan) ? 0.5 : 1,
                        }}
                        endIcon={!c.permissions.includes(studio?.plan) && <LookIcon className="w-4 h-4" />}
                        className={classNames('text-black', {
                            disable: !c.permissions.includes(studio?.plan),
                        })}
                        onClick={() => c.permissions.includes(studio?.plan) && handleChangeChapterType(c.value)}
                        key={c.value}
                    >
                        <div className="mx-0 my-1 text-xs 2xl:mx-2">{c.name}</div>
                    </Button>
                );
            })}
        </div>
    );
};
