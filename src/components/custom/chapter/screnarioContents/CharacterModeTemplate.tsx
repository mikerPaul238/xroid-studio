import React from 'react';
import CardCustom from '@src/components/custom/CardCustom';
import { CharacterMode } from '@src/types/block';

type Props = {
    onDelete: () => void;
    type: string;
    onCopy: () => void;
    isShowAddButton?: boolean;
    handleGetIndex?: () => void;
    handleMultiCopy?: (type: string) => void;
    block: CharacterMode;
    index: number;
};

function CharacterModeTemplate({ onCopy, onDelete, isShowAddButton, handleGetIndex, handleMultiCopy, block }: Props) {
    return (
        <CardCustom
            isCopy={false}
            isShowAddButton={isShowAddButton}
            handleGetIndex={handleGetIndex}
            handleMultiCopy={handleMultiCopy}
            onCopy={onCopy}
            onDelete={onDelete}
            title={'Character Mode'}
            color={'#3bd1ff'}
            className={
                'border-2 border-solid border-[#3bd1ff] min-w-[400px] max-w-[400px] 2xl:min-w-[600px] 2xl:max-w-[600px] w-full pb-8 h-full'
            }
            block={block}
        >
            <div className={`w-6 h-6 bg-[#3bd1ff] absolute right-0 top-0`}></div>
        </CardCustom>
    );
}

export default CharacterModeTemplate;
