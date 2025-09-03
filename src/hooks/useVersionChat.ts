import React, { useEffect } from 'react';
import { useAtom } from 'jotai';
import { blocksAtom } from '@src/store/atom/blocks.atom';
import { VersionChatGpt } from '@src/types/types';
import { BlockChatGptVersionUserChoice } from '@src/types/block';
import { useGetAllModels } from '@src/hooks/useGetAllModels';

export const useVersionChat = () => {
    const [newVersionData, setNewVersionData] = React.useState<VersionChatGpt[]>([]);
    const [blocks, setBlocks] = useAtom(blocksAtom);
    const blockItem = blocks?.find((item) => item.type === 'versionUserChoice') as BlockChatGptVersionUserChoice;
    const { modelList, loadingModels } = useGetAllModels();

    useEffect(() => {
        const modelsData = () => {
            if (modelList)
                setNewVersionData(
                    modelList.map((item) => {
                        if (item?.isDeleted) return null;
                        if (blockItem?.data?.modelIds?.includes(item.id)) {
                            return {
                                ...item,
                                selected: true,
                            };
                        }
                        return {
                            ...item,
                            selected: false,
                        };
                    })
                );
        };
        modelsData();
    }, [modelList]);

    return { newVersionData, setNewVersionData };
};
