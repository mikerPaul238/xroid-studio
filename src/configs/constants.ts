import { OWNER_IDS } from '../../common/ownerId';
import { Enecolor, GroupTextV2 } from '@src/types/block';

const NEXT_PUBLIC_APP_ENV = process.env.NEXT_PUBLIC_APP_ENV;
export const IS_PRODUCTION = NEXT_PUBLIC_APP_ENV === 'production';
export const COOKIE_XROID_ACCESS_TOKEN_KEY = `x_${NEXT_PUBLIC_APP_ENV}_access_token`;
export const COOKIE_XROID_REFRESH_TOKEN_KEY = `x_${NEXT_PUBLIC_APP_ENV}_refresh_token`;
export const COOKIE_XROID_CUSTOM_TOKEN_KEY = `x_${NEXT_PUBLIC_APP_ENV}_custom_token`;
export const COOKIE_XROID_USER_INFO_KEY = `x_${NEXT_PUBLIC_APP_ENV}_user_info`;

export const DATA_SELECT_STRUCTURE = [
    { value: 'text', label: '文字列' },
    { value: 'number', label: '数値' },
    { value: 'image', label: '画像' },
    { value: 'array', label: '配列' },
    { value: 'data', label: 'データ構造' },
];

export const DEFAULT_COLOR = [
    '#FF1717',
    '#FF5C00',
    '#FF9900',
    '#E1CB02',
    '#7EE100',
    '#00E14D',
    '#00E1E1',
    '#1790FF',
    '#0029FF',
    '#7000FF',
    '#BE0072',
    '#BE0022',
    '#690003',
    '#634100',
    '#0E6300',
    '#002863',
    '#3D0063',
    '#292929',
    '#5C5C5C',
    '#939393',
];

export const SELECTED_BUTTON = [
    { type: 'countDown', text: 'カウントダウン', color: '#ff0000' },
    { type: 'countUp', text: 'カウントアップ', color: 'white' },
];

export const SLIDE_SHOW = {
    layers: [
        { text: 'メンタロイドの後', value: 'after', color: '#F5BA15' },
        { text: 'メンタロイドの前', value: 'before', color: 'white' },
    ],
    showData: [
        { text: '表示', value: 'text', color: '#F5BA15' },
        { text: '非表示', value: 'image', color: 'white' },
    ],
    positions: [
        { text: '左', value: 'left', color: '#F5BA15' },
        { text: '中央', value: 'center', color: 'white' },
        { text: '右', value: 'right', color: 'white' },
    ],
};

export const SLIDE_ACTION = [
    { text: '更新', value: 'change', color: '#F5BA15' },
    { text: '終了', value: 'end', color: 'white' },
];

export const MOTION = [
    { text: '通常', value: 'normal', color: '#F5BA15' },
    { text: '幸福', value: 'happiness', color: 'white' },
    { text: '悲哀', value: 'sadness', color: 'white' },
    { text: '怒気', value: 'anger', color: 'white' },
    { text: '囁き', value: 'whisper', color: 'white' },
];

export const DEFAULT_POS = 'center';

// Akira-DNN
// Hikari-DNN
// Risa-DNN
// Takeru-DNN
// Yuina-DNN
// Show-DNN
export const OptionSpeaker = [
    {
        value: 'Mayu',
        label: 'Mayu (女性)',
    },
    {
        value: 'Hikari-DNN',
        label: 'Hikari (女性)',
    },
    {
        value: 'Risa-DNN',
        label: 'Risa (女性)',
    },
    {
        value: 'Yuina-DNN',
        label: 'Yuina (女性)',
    },
    {
        value: 'Takeru-DNN',
        label: 'Takeru (男性)',
    },
    {
        value: 'Show-DNN',
        label: 'Show (男性)',
    },
    {
        value: 'Akira-DNN',
        label: 'Akira (男性)',
    },
    {
        value: 'Tsuna',
        label: 'Tsuna (キャラクター)',
    },
    {
        value: 'Robota',
        label: 'Robota (キャラクター)',
    },
    {
        value: 'noVoice',
        label: '音声無し',
    },
];

export const OptionMayuEmotionLevel = [
    {
        value: 1,
        label: '1',
    },
    {
        value: 2,
        label: '2',
    },
    {
        value: 3,
        label: '3',
    },
    {
        value: 4,
        label: '4',
    },
];

export const OptionTsunaEmotionLevel = [
    {
        value: 1,
        label: '1',
    },
    {
        value: 2,
        label: '2',
    },
];
export const NO_VARIABLE_TEXT = 'noVariableText';
export const PROMPT = 'prompt';
export const CHAT_GTP_ANSWER = 'chatGPTAnswer';
export const MULTI_PROMPT_INPUT_ANSWER = 'multiPromptInputAnswer';
export const MULTI_PROMPT_INPUT = 'multiPromptInput';
export const QA_DOCS_BLOCK = 'qaDocumentsStruct';

export const LLM_VERSION_SETTING = 'versionSetting';

export const MULTI_TURN_PROMPT = 'multiTurnQA-Prompt';
export const MULTI_TURN_ANSWER = 'multiTurnQA-Answer';

export const SINGLE_TURN_PROMPT = 'singleTurnQA-Prompt';
export const SINGLE_TURN_ANSWER = 'singleTurnQA-Answer';

export const SINGLE_TURN_AI_PROMPT = 'singleTurnA-Prompt';
export const SINGLE_TURN_AI_ANSWER = 'singleTurnA-Answer';

export const SYSTEM_PROMPT = 'system-Prompt';

export const AI_ALL_TYPES = [
    MULTI_TURN_PROMPT,
    MULTI_TURN_ANSWER,
    SINGLE_TURN_PROMPT,
    SINGLE_TURN_ANSWER,
    SINGLE_TURN_AI_PROMPT,
    SINGLE_TURN_AI_ANSWER,
    SYSTEM_PROMPT,
];

export const BLOCK_USE_PROMPT_TEMPLATE = [MULTI_TURN_PROMPT, SINGLE_TURN_PROMPT, SINGLE_TURN_AI_PROMPT, SYSTEM_PROMPT];

export const BLOCK_USE_CHARACTER_TEMPLATE = [SYSTEM_PROMPT, SINGLE_TURN_AI_PROMPT, MULTI_TURN_PROMPT, SINGLE_TURN_PROMPT];

export const PROMPT_TYPES = AI_ALL_TYPES.filter((type) => type.includes('-Prompt'));

export const PROMPT_ANSWER_TYPES = AI_ALL_TYPES.filter((type) => type.includes('-Answer'));

export const TIMER_START = 'timer_start';
export const TIMER_END = 'timer_end';
export const TIMER_TRIGGER = 'time_trigger';
export const IF_START = 'if_start';
export const IF_END = 'if_end';
export const FOR_START = 'for_start';
export const FOR_END = 'for_end';
export const RECORD_START = 'record_start';
export const RECORD_END = 'record_end';
export const EXIT_IMAGE = 'exit_image';
export const START_IMAGE = 'start_image';
export const UROID_NAME = 'uRoid_name';
export const UROID_DES = 'uRoid_description';
export const UROID_THUMB = 'uRoid_thumbnail';
export const UROID_DEFAULTIMAGE = 'uRoid_defaultImage';
export const UROID_DEFAULT_IMAGE_CHOICE = 'uRoid_defaultImageChoice';
export const UROID_DEFAULT_IMAGE_RANDOM = 'uRoid_defaultImageRandom';
export const UROID_DEFAULTVOICE = 'uRoid_defaultVoice';
export const UROID_CHARPROMPT = 'uRoid_characterPrompt';

export const FULL_FIELD_UROID = [
    UROID_NAME,
    UROID_DES,
    UROID_THUMB,
    UROID_DEFAULTVOICE,
    UROID_CHARPROMPT
];
export const IMAGE_TYPE_UROID = [UROID_DEFAULTIMAGE, UROID_DEFAULT_IMAGE_CHOICE, UROID_DEFAULT_IMAGE_RANDOM];
export const YOUTUBE = 'youtube';
export const VIMEO = 'vimeo';
export const VIDEO = 'video';

export const CHATMODE = 'chatMode';
export const CHARACTER_MODE = 'characterMode';

export const CONTROL = 'control';
export const PRELOADING = 'preLoading';
export const TEXT = 'text';
export const IMAGE = 'image';
export const GRAPH_4 = 'graph_4';
export const GRAPH = 'graph';
export const INPUT = 'input';
export const BACKGROUND = 'background';
export const ENECOLOR_RANK_TEXT = 'enecolor_rank_text';
export const ENECOLOR_RANK_TEXT_V2 = 'enecolor_rank_textV2';
export const ENECOLOR_RANK_IMG = 'enecolor_rank_img';
export const ENECOLOR_RANK_IMG_V2 = 'enecolor_rank_imgV2';
export const TEXT_V2 = 'textV2';
export const ADD_ONE_TEXT = 'addOneText';
export const ADD_ALL_TEXT = 'addAllText';

export const BLOCK_USE_VOICE = [
    TEXT,
    TEXT_V2,
    ENECOLOR_RANK_TEXT,
    ADD_ONE_TEXT,
    ADD_ALL_TEXT,
    NO_VARIABLE_TEXT,
    ...PROMPT_ANSWER_TYPES,
];

export const BLOCK_USE_MAX_LENGTH = [MULTI_TURN_PROMPT, SINGLE_TURN_PROMPT];

export const INPUT_ENECOLOR_TEXT = 'inputEnecolorText';
export const INPUT_ENECOLOR_IMAGE = 'inputEnecolorImage';

export const STATUS = {
    unlisted: 'onlyDeepLink',
    private: 'onlyMe',
    public: 'productionMode',
};

export const InitEnecolor = {
    name: '',
    output_type: 'enecolor_4_rank',
    groupsText: {
        rank: 1,
        color: '',
        groups: ['', '', '', ''],
        userInput: '',
    } satisfies GroupTextV2,
} satisfies Enecolor;

export const regexGetVar = /{{([^{}]+)}}/g;

export const regexDecimal = /^\d*\.?\d*$/;

export const regexNumberOnly = /^[0-9]*$/;

export const regexSheetRange =
    /^(?:[a-zA-Z]+[1-9][0-9]*|[a-zA-Z]+:[a-zA-Z]+|[1-9][0-9]*:[1-9][0-9]*|[a-zA-Z]+[1-9][0-9]*:[a-zA-Z]+[1-9][0-9]*|[a-zA-Z]+![a-zA-Z]+[1-9][0-9]*:[a-zA-Z]+[1-9][0-9]*|[a-zA-Z]+![a-zA-Z]+:[a-zA-Z]+|[a-zA-Z]+![1-9][0-9]*:[1-9][0-9]*|[a-zA-Z]+![a-zA-Z]+[1-9][0-9]*)$/;

export const isSuperAdmin = (user) => {
    return OWNER_IDS.includes(user?.user_id);
};

export const isDev = () => {
    return process.env.NEXT_PUBLIC_APP_ENV === 'development';
};
export const isProd = () => {
    return process.env.NEXT_PUBLIC_APP_ENV === 'production';
};
export const isStg = () => {
    return process.env.NEXT_PUBLIC_APP_ENV === 'stg';
};

export const publicAppEnv = () => {
    return process.env.NEXT_PUBLIC_APP_ENV;
};

const replaceDoubleSlash = (path: string) => {
    return path.replace(/\/\//g, '/');
};
export const mentoroidApiUrl = (path?: string) => {
    return process.env.NEXT_PUBLIC_MENTOROID_API + path || '';
};
export const mentoroidApiClientUrl = (path?: string) => {
    return replaceDoubleSlash(mentoroidApiUrl('/client' + path));
};
export const mentoroidApiClientChapterUri = (id: string) => {
    return replaceDoubleSlash(mentoroidApiClientUrl('/chapters/' + id));
};

export const SCROLL_THRESHOLD = 800;

export const DIALOGUE_END_SETTING = {
    EXIT_BUTTON: 1,
    END_INPUT: 2,
    NUMBER_OF_ENDS: 3,
    ENDING_TIME: 4,
    INFINITE: 5,
};

// LLM MODEL
export const DEFAULT_LLM_MODEL_ID = 'model_ywGC6Isgozxx0k3Z'; // gpt 4o mini

export const PAY_TYPE = {
    paid: 'paid',
    charged: 'charged',
};
