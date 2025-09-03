import { PLAN_TYPES } from '@src/constants/plan';
import { PlanType } from '@src/types/types';

export const getPlanName = (plan: PlanType) => {
    switch (plan) {
        case PLAN_TYPES.ADMIN:
            return 'スーパーアドミン';
        case PLAN_TYPES.PRO:
            return 'プロ';
        case PLAN_TYPES.ENTERPRISE:
            return 'エンタープライズ';
        case PLAN_TYPES.PLUS:
            return 'プラス';
        case PLAN_TYPES.FREE:
            return 'フリー';
        default:
            return 'フリー';
    }
};

export const getPlanClass = (plan: PlanType) => {
    switch (plan) {
        case PLAN_TYPES.ADMIN:
            return 'error';
        case PLAN_TYPES.PRO:
            return 'success';
        case PLAN_TYPES.ENTERPRISE:
            return 'processing';
        case PLAN_TYPES.PLUS:
            return 'warning';
        case PLAN_TYPES.FREE:
            return 'default';
        default:
            return 'default';
    }
};
