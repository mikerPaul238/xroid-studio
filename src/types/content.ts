import { Enumerate } from '@src/types/computedRange';
import { EmbedData } from '@src/types/types';
import { separateSettings } from '@src/types/commonType';

export interface Basic {
    freeAll?: boolean;
    purchaseAll?: boolean;
    waitForFree?: boolean;
}

interface Chapter {
    free?: number[];
    purchase?: number;
    waitForFree?: number[];
    listChanged?: string[];
    changed?: boolean;
}

export interface CubeOptions {
    cube?: number;
    basic?: Basic;
    chapter?: Chapter;
}

export type ReleaseOptionsType = 'none' | 'weekly' | 'biweekly' | 'monthly';

export interface ReleaseOptions {
    type?: ReleaseOptionsType;
    day?: Enumerate<7>;
    week?: Enumerate<6>;
}

export interface Content {
    categories?: { id: string; index: number }[];
    id?: string;
    userId?: string;
    title?: string;
    deeplink?: string;
    imageTitle?: string;
    thumbnail?: string;
    dataStructureIds?: string[];
    mentoroids?: string[];
    folderId?: string;
    description?: string;
    cubeOptions?: CubeOptions;
    releaseOptions?: ReleaseOptions;
    viewOptions?: string[];
    isDeleted?: boolean;
    categoriesId?: string[];
    isAbleComment?: boolean;
    isAbleSkip?: boolean;
    schoolAI?: boolean;
    businessB?: boolean;
    withFriend?: boolean;
    adviceC?: boolean;
    createdAt?: any;
    updatedAt?: any;
    index?: number;
    separateSettings?: separateSettings;
    embedData?: EmbedData;
    defaultMode?: string;
    status?: string;
    aiFee?: string;
}

export interface ContentState {
    id?: string;
    viewOptions?: string[];
    aiFee?: string;
    thumb?: string;
    previewUrl?: string;
    title?: string;
    imageTitle?: string;
    description?: string;
    cube?: number;
    waitForFree?: boolean;
    freeAll?: boolean;
    purchaseAll?: boolean;
    mentoroid?: string[];
    waitForFreeData?: number[];
    purchaseData?: number;
    freeData?: number[];
    url?: string;
    showQRCode?: boolean;
    saveLoading?: boolean;
    deepLink?: string;
    releaseOptions?: ReleaseOptions;
    previewImageTitle?: string;
    checkActive?: string;
    categoriesId?: string[];
    categories?: { id: string; index: number }[];
    isAbleComment?: boolean;
    isAbleSkip?: boolean;
    schoolAI?: boolean;
    businessB?: boolean;
    withFriend?: boolean;
    adviceC?: boolean;
    listChanged?: string[];
    changed?: boolean;
    separateSettings?: separateSettings;
    embedData?: EmbedData;
    defaultMode?: string;
    status?: string;
}

export type ContentStateValues = ContentState[keyof ContentState];

export type ListFoldersProps = {
    id: string;
    index: number;
    name: string;
};
