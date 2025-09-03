import { LlmModel } from './types';
export interface DocItem {
    url: string;
    index: number;
    id: string;
    name: string;
    type: string;
}
export interface QaDocTemplate {
    id?: string;
    model?: string;
    title?: string;
    gs_docs?: DocItem[];
    urls?: DocItem[];
    ytlinks?: DocItem[];
    spreadsheet_ids?: DocItem[];
    presentation_ids?: DocItem[];
    gdoc_ids?: DocItem[];
    modelId?: string;
    llmModel?: LlmModel;
    userId?: string;
    index?: number;
}

export interface Sheet {
    id: string;
    spreadsheetId: string;
    title: string;
    createdAt: number;
    updatedAt: number;
}
