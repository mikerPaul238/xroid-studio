import { Prompt } from './prompt';

export interface PromptCategoryValues {
    name: string;
}

export interface PromptCategory {
    id: string;
    createdAt: any;
    isDeleted: boolean;
    name: string;
    userId: string;
    updatedAt: any;
    prompts: Prompt[];
}
