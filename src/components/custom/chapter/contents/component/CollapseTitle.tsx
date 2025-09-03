import { Chapter } from '@src/types/types';
import React from 'react';

type Props = {
    chapter: Chapter;
    setChapter: React.Dispatch<React.SetStateAction<Chapter>>;
};

function CollapseTitle({ chapter, setChapter }: Props) {
    return (
        <div className={'flex gap-5 items-center z-50 py-7 laptop:py-4'}>
            <span className={'pr-10'}>シナリオの製作</span>
        </div>
    );
}

export default CollapseTitle;
