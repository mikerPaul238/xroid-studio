export const PLAN_TYPES = {
    FREE: 'free',
    PLUS: 'plus',
    PRO: 'pro',
    ENTERPRISE: 'enterprise',
    ADMIN: 'admin',
};

export const TIME_INTERVAL_TYPES = {
    Daily: 'daily',
    Weekly: 'weekly',
    Monthly: 'monthly',
    Yearly: 'yearly',
};

export const getTimeLabel = (type: string) => {
    switch (type) {
        case TIME_INTERVAL_TYPES.Daily:
            return '日々';
        case TIME_INTERVAL_TYPES.Weekly:
            return '週々';
        case TIME_INTERVAL_TYPES.Monthly:
            return '月々';
        case TIME_INTERVAL_TYPES.Yearly:
            return '年々';
        default:
            return '';
    }
};

export const getTimeLabelV2 = (type: string) => {
    switch (type) {
        case TIME_INTERVAL_TYPES.Daily:
            return '日払い';
        case TIME_INTERVAL_TYPES.Weekly:
            return '週払い';
        case TIME_INTERVAL_TYPES.Monthly:
            return '月払い';
        case TIME_INTERVAL_TYPES.Yearly:
            return '年払い';
        default:
            return '';
    }
};

export const CONTENT_FREE_MAX_COUNT = 1;
export const ROID_FREE_MAX_COUNT = 1;
