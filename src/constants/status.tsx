import { STATUS } from '@src/configs/constants';
import { FaGlobeAmericas } from 'react-icons/fa';
import { FaLink } from 'react-icons/fa6';
import { TbLockFilled } from 'react-icons/tb';
import { PLAN_TYPES } from './plan';

export const getStatusLabel = (status: string) => {
    switch (status) {
        case STATUS.private:
            return 'プライベート（非公開）';
        case STATUS.public:
            return '公開';
        case STATUS.unlisted:
            return '限定公開';
        default:
            return 'プライベート（非公開）';
    }
};

export const CONTENT_STATUS = [
    {
        key: STATUS.private,
        title: getStatusLabel(STATUS.private),
        description: '自分のみが閲覧可能',
        icon: <TbLockFilled size={16} />,
        permissions: [PLAN_TYPES.FREE, PLAN_TYPES.PLUS, PLAN_TYPES.PRO, PLAN_TYPES.ENTERPRISE, PLAN_TYPES.ADMIN],
    },
    {
        key: STATUS.public,
        title: getStatusLabel(STATUS.public),
        description: 'Xroid上の誰でも閲覧可能',
        icon: <FaGlobeAmericas size={16} />,
        permissions: [PLAN_TYPES.PLUS, PLAN_TYPES.PRO, PLAN_TYPES.ADMIN],
    },
    {
        key: STATUS.unlisted,
        title: getStatusLabel(STATUS.unlisted),
        description: 'リンクを知ってる人のみが閲覧可能',
        icon: <FaLink size={16} />,
        permissions: [PLAN_TYPES.PLUS, PLAN_TYPES.PRO, PLAN_TYPES.ENTERPRISE, PLAN_TYPES.ADMIN],
    },
];

export const CHAPTER_STATUS = [
    {
        key: STATUS.private,
        title: getStatusLabel(STATUS.private),
        description: '自分のみが閲覧可能',
        icon: <TbLockFilled size={16} />,
        permissions: [PLAN_TYPES.PRO, PLAN_TYPES.ENTERPRISE, PLAN_TYPES.ADMIN],
    },
    {
        key: STATUS.public,
        title: getStatusLabel(STATUS.public),
        description: 'Xroid上の誰でも閲覧可能',
        icon: <FaGlobeAmericas size={16} />,
        permissions: [PLAN_TYPES.PRO, PLAN_TYPES.ADMIN],
    },
    {
        key: STATUS.unlisted,
        title: getStatusLabel(STATUS.unlisted),
        description: (
            <span>
                リンクを知ってる人のみが閲覧可能、
                <br />
                どこにでも埋め込みは可能です
            </span>
        ),
        icon: <FaLink size={16} />,
        permissions: [PLAN_TYPES.PRO, PLAN_TYPES.ENTERPRISE, PLAN_TYPES.ADMIN],
    },
];
