import React from 'react';
import BoltIcon from '@mui/icons-material/Bolt';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import Checkbox from '@mui/material/Checkbox';
import { useVersionChat } from '@src/hooks/useVersionChat';
import { readWriteBlocksAtom } from '@src/store/atom/blocks.atom';
import { useAtom, useSetAtom } from 'jotai';
import { cloneDeep } from 'lodash';
import { BlockChatGptVersionUserChoice } from '@src/types/block';
import { ChapterError, chapterErrorAtom, clearChapterErrorAtom } from '@src/store/atom/chapterError.atom';
import { VersionChatGpt } from '@src/types/types';

type props = {
    block: BlockChatGptVersionUserChoice;
};

interface ChatGPTChoiceProps {
    block: BlockChatGptVersionUserChoice;
    chapterError: ChapterError;
    handleSelect: (item: any, index: number) => void;
}

export const ChatGPTChoiceContent: React.FC<ChatGPTChoiceProps> = ({ block, chapterError, handleSelect }) => {
    const { newVersionData } = useVersionChat();

    return (
        <div className={'flex flex-col w-full'}>
            <div className={`flex gap-2 bg-[#BBDEFB] rounded p-2`}>
                {newVersionData?.map((item, index: number) => {
                    return (
                        <div key={index} className={'w-full flex flex-col m-auto'}>
                            <div
                                className={`flex items-center justify-center text-sm ${Boolean(block?.data?.modelIds?.includes(item.id)) && 'bg-white p-2 rounded text-[#4AA181]'}`}
                            >
                                {item.name}
                            </div>
                        </div>
                    );
                })}
            </div>
            <div className={`flex gap-2 ${chapterError.hasVersionUserChoice && 'border border-solid border-red-500'}`}>
                {newVersionData?.map((item, index: number) => {
                    return (
                        <div
                            key={index}
                            className={`items-center w-full flex flex-col font-bold my-1 ${Boolean(block?.data?.modelIds?.includes(item.id)) ? 'text-[#4AA181]' : ''}`}
                        >
                            {item.context}
                            <Checkbox
                                checked={Boolean(block?.data?.modelIds?.includes(item.id))}
                                className={'-mt-2'}
                                onChange={() => handleSelect(item, index)}
                            />
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

function ChatGPTChoice({ block }: props) {
    const { newVersionData, setNewVersionData } = useVersionChat();
    const updateBlocks = useSetAtom(readWriteBlocksAtom);
    const [chapterError] = useAtom(chapterErrorAtom);
    const clearChapterError = useSetAtom(clearChapterErrorAtom);

    const handleSelect = (item: VersionChatGpt) => {
        const newData = newVersionData.map((i) =>
            i.id !== item.id
                ? i
                : {
                      ...i,
                      selected: !i.selected,
                  }
        );

        setNewVersionData(newData);

        const _block = cloneDeep(block);
        _block.data = {
            ...block?.data,
            modelIds: newData.filter((i) => i.selected).map((i) => i.id),
        };
        updateBlocks(_block);
        clearChapterError('hasVersionUserChoice');
    };

    return <ChatGPTChoiceContent block={block} chapterError={chapterError} handleSelect={handleSelect} />;
}

export default ChatGPTChoice;
