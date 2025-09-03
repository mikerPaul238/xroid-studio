import React, { useEffect, useMemo } from 'react';
import CardCustom from '@src/components/custom/CardCustom';
import Dropdown from '@src/components/custom/Dropdown';
import { cloneDeep, includes } from 'lodash';
import { useAtom, useSetAtom } from 'jotai';
import { structureIdInnChapterAtom } from '@src/store/atom/structureIdsInChapter.atom';
import { useStructureDataAtom } from '@src/store/atom/structureData.atom';
import { readWriteBlocksAtom } from '@src/store/atom/blocks.atom';
import { BlockContinuousChat } from '@src/types/block';
import { ChapterError, chapterErrorAtom, clearChapterErrorAtom } from '@src/store/atom/chapterError.atom';

type props = {
    block: BlockContinuousChat;
    onChange?: (p: any) => void;
    onDelete: () => void;
    onCopy: () => void;
    isShowAddButton: boolean;
    handleMultiCopy: (item: any) => void;
    handleGetIndex: () => void;
};

interface ConditionChatContentProps {
    onChangeStruct: (value: string) => void;
    chapterError?: ChapterError;
}

export const ConditionChatContent: React.FC<ConditionChatContentProps> = ({ onChangeStruct, chapterError }) => {
    const [ids] = useAtom(structureIdInnChapterAtom);
    const [structureDataAtom] = useStructureDataAtom();
    const [selectedStructId] = React.useState<string>('');

    const structure =
        structureDataAtom
            ?.map((struct) => {
                if (includes(ids, struct.id)) return struct;
            })
            .filter((item) => item !== undefined && item?.contentId) || [];

    const dataStructIds = useMemo(() => {
        let data = [];
        structure?.forEach((item) => {
            item.items.forEach((i) => {
                if (!i.fieldPath) return;
                data.push({
                    value: i.id,
                    label: `${item.name} : ${i.fieldPath}`,
                });
            });
        });
        return data;
    }, [structure]);

    return (
        <div className="flex flex-col gap-2 items-center">
            <span className="text-sm font-bold">チャットを選んでください</span>
            <Dropdown
                dataSelect={dataStructIds}
                onChange={(e) => onChangeStruct(e.target.value)}
                value={selectedStructId}
                className={`w-[300px] ${chapterError.hasContinuousChat && 'border border-solid border-red-500'}`}
            />
        </div>
    );
};

function ContinuousChat({ block, onDelete, onCopy, isShowAddButton, handleMultiCopy, handleGetIndex }: props) {
    const updateBlocks = useSetAtom(readWriteBlocksAtom);
    const [ids] = useAtom(structureIdInnChapterAtom);
    const [structureDataAtom] = useStructureDataAtom();
    const [selectedStructId, setSelectedStructId] = React.useState<string>('');
    const [chapterError] = useAtom(chapterErrorAtom);
    const clearChapterError = useSetAtom(clearChapterErrorAtom);

    useEffect(() => {
        setSelectedStructId(block?.data?.dataStructureId ?? '');
    }, [block?.data?.dataStructureId]);

    const structure =
        structureDataAtom
            ?.map((struct) => {
                if (includes(ids, struct.id)) return struct;
            })
            .filter((item) => item !== undefined && item?.contentId) || [];

    const onChangeStruct = (value: string) => {
        setSelectedStructId(value);

        const _block = cloneDeep(block);
        const parentId = structure.find((item) => item.items.find((i) => i.id === value))?.id;
        const structItem = structure.find((item) => item.items.find((i) => i.id === value));
        const chatTitle = structItem?.items.find((i) => i.id === value);
        _block.data.dataStructureId = value;
        _block.data.parentId = parentId;
        _block.data.chatTitle = chatTitle?.fieldPath;
        updateBlocks(_block);
        clearChapterError('hasContinuousChat');
    };

    return (
        <div>
            <CardCustom
                isCopy={false}
                onCopy={onCopy}
                block={block}
                isShowAddButton={isShowAddButton}
                handleMultiCopy={handleMultiCopy}
                handleGetIndex={handleGetIndex}
                onDelete={onDelete}
                title={'ChatGPT chatID'}
                color={'#74AA9C'}
                className={`border-2 border-solid border-[#74AA9C] min-w-[400px] max-w-[400px] 2xl:min-w-[600px] 2xl:max-w-[600px] w-full ${
                    chapterError.hasContinuousChat && 'border border-solid border-red-500'
                }`}
            >
                <ConditionChatContent onChangeStruct={onChangeStruct} chapterError={chapterError} />
            </CardCustom>
        </div>
    );
}

export default ContinuousChat;
