import {
    CONTROL,
    DEFAULT_LLM_MODEL_ID,
    IMAGE,
    LLM_VERSION_SETTING,
    MULTI_TURN_ANSWER,
    MULTI_TURN_PROMPT,
    SINGLE_TURN_ANSWER,
    SINGLE_TURN_PROMPT,
    SYSTEM_PROMPT,
    TEXT_V2,
} from '@src/configs/constants';

export const generateBlock = (type: string, rawValue: string) => {
    const block: any = {
        type: type,
        data: {},
    };
    switch (type) {
        case CONTROL:
            block.data = null;
            break;
        case IMAGE:
            block.data.url = rawValue.trim();
            block.data.delay = 0;
            break;
        case TEXT_V2:
            block.data.groupsStruct = [];
            block.data.groupsText = [];
            block.data.message = {
                english: rawValue.trim(),
                japanese: rawValue.trim(),
                japaneseMp3: '',
            };
            block.data.output_type = 'text';
            break;
        case SINGLE_TURN_PROMPT:
            block.data.adminPrompt1 = '';
            block.data.adminPrompt2 = '';
            block.data.characterPrompt1 = '';
            block.data.characterPrompt2 = '';
            block.data.groupsStruct = [];
            block.data.groupsText = [];
            block.data.isNotShowForUser = false;
            block.data.output_type = 'text';
            block.data.userInput = rawValue.trim();
            break;
        case SINGLE_TURN_ANSWER:
            block.data.continueType = 1;
            block.data.isNotShowForUser = false;
            block.data.promptBlockId = '';
            break;
        case MULTI_TURN_PROMPT:
            block.data.adminPrompt1 = '';
            block.data.adminPrompt2 = '';
            block.data.characterPrompt1 = '';
            block.data.characterPrompt2 = '';
            block.data.groupsStruct = [];
            block.data.groupsText = [];
            block.data.isNotShowForUser = false;
            block.data.output_type = 'text';
            block.data.userInput = rawValue.trim();
            break;
        case MULTI_TURN_ANSWER:
            block.data.continueType = 1;
            block.data.customTheme = { bgColor: '#c64a4a', textColor: '#ffffff' };
            block.data.dataEndInput = { dataInput: '', parentId: '', fieldPath: '' };
            block.data.endButtonLabel = '言語生成AIとの対話を終了する';
            block.data.isNotShowForUser = false;
            block.data.promptBlockId = '';
            block.data.quantityAnswer = 0;
            block.data.specialCharacterToEnd = '';
            block.data.timeoutAnswer = '00:00';
            break;
        case SYSTEM_PROMPT:
            block.data.groupsStruct = [];
            block.data.groupsText = [];
            block.data.isNotShowForUser = true;
            block.data.output_type = 'text';
            block.data.prompt = rawValue.trim();
            break;
        case LLM_VERSION_SETTING:
            block.data.chatTitle = '';
            block.data.dataStructureId = '';
            block.data.parentId = '';
            block.data.modelId = DEFAULT_LLM_MODEL_ID;
            break;
        default:
            break;
    }

    return block;
};
