import { LLM_VERSION_SETTING } from '@src/configs/constants';
import { cloneDeep } from 'lodash';
import { type Block } from '../../types/block';

const normalizeBlocks = (blocks: Block[] = []): Block[] => {
    const newBlocks = cloneDeep(blocks).map((block) => {
        switch (block.type) {
            case LLM_VERSION_SETTING: {
                const _block = cloneDeep(block);
                const newBlockData = _block.data;

                //@ts-ignore
                if (newBlockData?.temperature) {
                    //@ts-ignore
                    newBlockData.temperature = Number(newBlockData?.temperature);
                } else {
                    //@ts-ignore
                    newBlockData.temperature = undefined;
                }

                //@ts-ignore
                if (newBlockData?.top_p) {
                    //@ts-ignore
                    newBlockData.top_p = Number(newBlockData?.top_p);
                } else {
                    //@ts-ignore
                    newBlockData.top_p = undefined;
                }

                //@ts-ignore
                if (newBlockData?.max_tokens) {
                    //@ts-ignore
                    newBlockData.max_tokens = Number(newBlockData?.max_tokens);
                } else {
                    //@ts-ignore
                    newBlockData.max_tokens = undefined;
                }

                //@ts-ignore
                if (newBlockData?.frequency_penalty) {
                    //@ts-ignore
                    newBlockData.frequency_penalty = Number(newBlockData?.frequency_penalty);
                } else {
                    //@ts-ignore
                    newBlockData.frequency_penalty = undefined;
                }
                //@ts-ignore
                if (newBlockData?.presence_penalty) {
                    //@ts-ignore
                    newBlockData.presence_penalty = Number(newBlockData?.presence_penalty);
                } else {
                    //@ts-ignore
                    newBlockData.presence_penalty = undefined;
                }

                //@ts-ignore
                if (!newBlockData?.stop) {
                    //@ts-ignore
                    newBlockData.stop = undefined;
                }

                const newBlock = {
                    ..._block,
                    data: newBlockData,
                };
                return newBlock;
            }
            default:
                return block;
        }
    });

    return newBlocks;
};

export default normalizeBlocks;
