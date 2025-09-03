import React from 'react';
import CardCustom from '@src/components/custom/CardCustom';
import { ChatMode } from '@src/types/block';

type Props = {
    onDelete: () => void;
    type: string;
    onCopy: () => void;
    isShowAddButton?: boolean;
    handleGetIndex?: () => void;
    handleMultiCopy?: (type: string) => void;
    block: ChatMode;
    index: number;
};

function PreLoadingTemplate({
    onCopy,
    onDelete,
    isShowAddButton,
    handleGetIndex,
    handleMultiCopy,
    index,
    block,
}: Props) {
    return (
        <CardCustom
            isCopy={false}
            isClose={true}
            isShowAddButton={isShowAddButton}
            handleGetIndex={handleGetIndex}
            handleMultiCopy={handleMultiCopy}
            onCopy={onCopy}
            onDelete={onDelete}
            title={'PreLoading'}
            color={'#64DD17'}
            className={
                'border-2 border-solid border-[#64DD17] min-w-[400px] max-w-[400px] 2xl:min-w-[600px] 2xl:max-w-[600px] w-full pb-8 h-full text-center p-5'
            }
            block={block}
        >
            <div className={`w-6 h-6 bg-[#64DD17] absolute right-0 top-0`}></div>
            <span className={`text-[14px]`}>このブロックまでを先に読み込んで、シナリオが開始されます。</span>
        </CardCustom>
    );
}

export default PreLoadingTemplate;
