import { rerenderInputGroupsTextEnecolor } from '@src/utils/blockEnecolor';
import { cloneDeep } from 'lodash';
import {
    Block,
    BlockChatGptAnswer,
    BlockEnecolorRankText,
    BlockPrompt,
    BlockPromptInput,
    BlockText,
} from '@src/types/block';
import {
    MULTI_TURN_PROMPT,
    MULTI_TURN_ANSWER,
    SINGLE_TURN_PROMPT,
    PROMPT_TYPES,
    SINGLE_TURN_AI_PROMPT,
    SINGLE_TURN_ANSWER,
    SINGLE_TURN_AI_ANSWER,
} from '@src/configs/constants';

export const customBlocks = (blocks: Block[]): Block[] => {
    if (!blocks?.length) return [];
    const newBlocks = cloneDeep(blocks);

    return newBlocks.map((item, idx) => {
        switch (item.type) {
            case 'text':
                const blockText = { ...item, index: idx } as BlockText;
                const groupText =
                    rerenderInputGroupsTextEnecolor(blockText.data.output_type, blockText?.data.groupsText) ?? [];
                return {
                    ...blockText,
                    data: {
                        ...blockText.data,
                        groupsText: groupText,
                    },
                } satisfies BlockText;
            case SINGLE_TURN_AI_PROMPT:
                const blockPrompt = { ...item, index: idx } as BlockPrompt;
                const groupTextPrompt =
                    rerenderInputGroupsTextEnecolor(blockPrompt.data.output_type, blockPrompt?.data.groupsText) ?? [];
                delete blockPrompt.data.message;
                return {
                    ...blockPrompt,
                    characters: blockPrompt?.characters?.map((c) => {
                        if (c.isVoice) {
                            if (blockPrompt.type === SINGLE_TURN_AI_PROMPT) {
                                return {
                                    ...c,
                                    characterPrompt1: '',
                                    characterPrompt2: '',
                                };
                            } else
                                return {
                                    ...c,
                                    characterPrompt1: blockPrompt.data.characterPrompt1,
                                    characterPrompt2: blockPrompt.data.characterPrompt2,
                                };
                        }
                        return c;
                    }),
                    data: {
                        ...blockPrompt.data,
                        groupsText: groupTextPrompt,
                    },
                } satisfies BlockPrompt;
            case SINGLE_TURN_PROMPT:
            case MULTI_TURN_PROMPT:
                const blockPromptInput = { ...item, index: idx } as BlockPromptInput;
                const groupTextPromptInput =
                    rerenderInputGroupsTextEnecolor(
                        blockPromptInput.data.output_type,
                        blockPromptInput?.data.groupsText
                    ) ?? [];
                delete blockPromptInput.data.message;
                return {
                    ...blockPromptInput,
                    characters: blockPromptInput?.characters?.map((c) => {
                        if (c.isVoice) {
                            if ([SINGLE_TURN_PROMPT, MULTI_TURN_PROMPT].includes(blockPromptInput.type)) {
                                return {
                                    ...c,
                                    characterPrompt1: '',
                                    characterPrompt2: '',
                                };
                            } else
                                return {
                                    ...c,
                                    characterPrompt1: blockPromptInput.data.characterPrompt1,
                                    characterPrompt2: blockPromptInput.data.characterPrompt2,
                                };
                        }
                        return c;
                    }),
                    data: {
                        ...blockPromptInput.data,
                        groupsText: groupTextPromptInput,
                    },
                };

            case 'enecolor_rank_text':
                const blockEnecolorRankText = { ...item, index: idx } as BlockEnecolorRankText;
                let groupsTextEnecolor = rerenderInputGroupsTextEnecolor(
                    blockEnecolorRankText?.data.output_type,
                    blockEnecolorRankText?.data.groupsText
                );
                return {
                    ...blockEnecolorRankText,
                    data: {
                        ...blockEnecolorRankText.data,
                        groupsText: groupsTextEnecolor,
                    },
                };
            case MULTI_TURN_ANSWER:
            case SINGLE_TURN_AI_ANSWER:
            case SINGLE_TURN_ANSWER:
                const blockChatGptAnswer = { ...item, index: idx } as BlockChatGptAnswer;
                const index = blocks.findIndex((block) => block?.id === item.id);
                if (index <= 0) return blockChatGptAnswer;
                const prevBlockType = blocks[index - 1].type;
                const getIsShowLog = () => {
                    if (prevBlockType === 'prompt') {
                        return blocks[index - 1].isShowLog || false;
                    } else {
                        return true;
                    }
                };
                const nearListPrompt = () => {
                    for (let i = index; i >= 0; i--) {
                        if (PROMPT_TYPES.includes(blocks[i].type)) {
                            return blocks[i].id;
                        }
                    }
                };
                return {
                    ...blockChatGptAnswer,
                    type: item.type,
                    data: {
                        ...blockChatGptAnswer.data,
                        promptBlockId: nearListPrompt() || blockChatGptAnswer?.data?.promptBlockId || null,
                    },
                    isShowLog: getIsShowLog(),
                };
            default:
                return { ...item, index: idx };
        }
    });
};
