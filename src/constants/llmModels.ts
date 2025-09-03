export const VERSION_WARNING_MIN = 30;
export const VERSION_WARNING_KEY_LOCAL = 'versionWarning';
export const CURRENCY_DEFAULT = 'キューブ';
export const UNIT_PRICE_DEFAULT = '1文字';

export const LLM_MODELS = {
    CHATGPT: 'chatgpt',
    GEMINI: 'gemini',
    CLAUDE: 'claude',
    GROQ: 'groq',
    EMBEDDING: 'embedding',
};

export const getModelLabel = (type: string) => {
    switch (type) {
        case LLM_MODELS.CHATGPT:
            return 'OpenAI';
        case LLM_MODELS.GEMINI:
            return 'Gemini';
        case LLM_MODELS.CLAUDE:
            return 'Claude';
        case LLM_MODELS.GROQ:
            return 'Groq';
        case LLM_MODELS.EMBEDDING:
            return 'Embedding';
        default:
            return '';
    }
};

export const DOCS_MODEL = [
    {
        name: getModelLabel(LLM_MODELS.CHATGPT),
        href: 'https://platform.openai.com/docs/models',
    },
    {
        name: getModelLabel(LLM_MODELS.GEMINI),
        href: 'https://ai.google.dev/gemini-api/docs/models/gemini',
    },
    {
        name: getModelLabel(LLM_MODELS.CLAUDE),
        href: 'https://docs.anthropic.com/ja/docs/about-claude/models',
    },
    {
        name: getModelLabel(LLM_MODELS.GROQ),
        href: 'https://console.groq.com/docs/models',
    },
];
