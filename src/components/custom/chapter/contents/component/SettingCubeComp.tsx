import React from 'react';
import { Chapter } from '@src/types/types';
import CubeIcon from '@src/components/Icons/CubeIcon';

type Props = {
    chapter: Chapter;
    onClick: () => void;
};

function SettingCubeComp({ chapter, onClick }: Props) {
    return (
        <div>
            <div className="max-w-fit pt-5 flex flex-col justify-items-center">
                <span className="text-xs pb-2">このチャプターの課金</span>
                <div className="flex items-center gap-2 m-auto">
                    <CubeIcon className="w-[30px] h-[30px] cursor-pointer" />

                    <span className={''}>{chapter?.cube || 0}</span>
                </div>
            </div>
        </div>
    );
}

export default SettingCubeComp;
