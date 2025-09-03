import { LLM_VERSION_SETTING } from '@src/configs/constants';
import { Block } from '@src/types/block';

export const disableChatGPTVersion = (blocks: Block[]) => {
    if (!blocks) return;
    return Boolean(
        blocks?.find(
            (block) =>
                block.type === 'versionUserChoice' ||
                block.type === LLM_VERSION_SETTING ||
                block.type === 'continuousChat'
        )
    );
};
