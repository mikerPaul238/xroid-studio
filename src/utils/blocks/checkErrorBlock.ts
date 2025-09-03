import { DIALOGUE_END_SETTING, MULTI_TURN_ANSWER } from './../../configs/constants';
import { Block, BlockChatGptAnswer } from './../../types/block';

export const checkMultiTurnPromptAnswer = (block: BlockChatGptAnswer): boolean => {
    const { continueType, endButtonLabel, specialCharacterToEnd, quantityAnswer, timeoutAnswer } = block.data;

    let isError = false;

    switch (continueType) {
        case DIALOGUE_END_SETTING.EXIT_BUTTON: {
            if (!endButtonLabel) {
                isError = true;
                break;
            } else {
                isError = false;
                break;
            }
        }
        case DIALOGUE_END_SETTING.END_INPUT: {
            if (!specialCharacterToEnd) {
                isError = true;
                break;
            } else {
                isError = false;
                break;
            }
        }
        case DIALOGUE_END_SETTING.NUMBER_OF_ENDS: {
            if (!quantityAnswer) {
                isError = true;
                break;
            } else {
                isError = false;
                break;
            }
        }
        case DIALOGUE_END_SETTING.ENDING_TIME: {
            if (!timeoutAnswer || timeoutAnswer === '00:00') {
                isError = true;
                break;
            } else {
                isError = false;
                break;
            }
        }

        default: {
        }
    }

    return isError;
};

const checkErrorBlock = (blocks: Block[]): boolean => {
    let isError = false;

    for (let i = 0; i < blocks.length; i++) {
        switch (blocks[i].type) {
            case MULTI_TURN_ANSWER: {
                isError = checkMultiTurnPromptAnswer(blocks[i] as BlockChatGptAnswer);
            }

            default: {
                continue;
            }
        }
    }

    return isError;
};

export default checkErrorBlock;
