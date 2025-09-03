export interface PromptValues {
    id: string;
    promptCategoryId: string;
    name: string;
    adminPrompt1?: string;
    adminPrompt2?: string;
    model?: string;
    version?: string;
    userInput?: string;
    modelIds?: string[];
}
export interface Prompt {
    id?: string;
    promptCategoryId?: string;
    createdAt?: any;
    isDeleted?: boolean;
    name?: string;
    characterPrompt1?: string;
    characterPrompt2?: string;
    adminPrompt1?: string;
    adminPrompt2?: string;
    model?: string;
    version?: string;
    userInput?: string;
    userId?: string;
    modelIds?: string[];
    isShare?: boolean;
    updatedAt?: any;
}

export interface ModelAI {
    model: string;
    version: string;
}

export type TAction = 'editor' | 'template' | 'copy' | 'select' | 'copyAndSave';
