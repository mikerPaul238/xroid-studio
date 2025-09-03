import { PLAN_TYPES } from './plan';

export const TAB_COLUMNS = [
    {
        id: 'category',
        label: 'カテゴリ',
        minWidth: 120,
        align: 'center',
    },
    {
        id: 'comment',
        label: 'メッセージ',
        minWidth: 250,
        align: 'center',
    },
    {
        id: 'action',
        label: 'アクション',
        minWidth: 170,
        align: 'center',
    },
];

export const CHAPTER_TYPES = [
    {
        value: 'standard',
        name: 'スタンダード',
        permissions: [PLAN_TYPES.FREE, PLAN_TYPES.PLUS, PLAN_TYPES.ENTERPRISE, PLAN_TYPES.PRO, PLAN_TYPES.ADMIN],
    },
    {
        value: 'tool',
        name: 'ツール',
        permissions: [PLAN_TYPES.FREE, PLAN_TYPES.PLUS, PLAN_TYPES.ENTERPRISE, PLAN_TYPES.PRO, PLAN_TYPES.ADMIN],
    },
    {
        value: 'roid',
        name: 'ロイド',
        permissions: [PLAN_TYPES.FREE, PLAN_TYPES.PLUS, PLAN_TYPES.ENTERPRISE, PLAN_TYPES.PRO, PLAN_TYPES.ADMIN],
    },
    {
        value: 'createURoid',
        name: 'ロイド作成',
        permissions: [PLAN_TYPES.ENTERPRISE, PLAN_TYPES.PRO, PLAN_TYPES.ADMIN],
    },
];

export const AI_FEE = {
    CREATOR: 'creator',
    USER: 'user',
};
