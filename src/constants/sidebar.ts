import { ISideBar, ISideBarRight } from '@src/types/sidebar';
import { FaDatabase } from 'react-icons/fa';
import { MdPermMedia } from 'react-icons/md';
import { GrResources } from 'react-icons/gr';
import { IoTerminal } from 'react-icons/io5';
import { MdContentPaste } from 'react-icons/md';
import { FaUserCog } from 'react-icons/fa';
import { FaUserPlus } from 'react-icons/fa';
import { FaImage } from 'react-icons/fa';
import { TbCategoryFilled } from 'react-icons/tb';
import { FaUsersGear } from 'react-icons/fa6';
import { BiSolidColor } from 'react-icons/bi';
import { MdOutlineAutoAwesome } from 'react-icons/md';
import { FaRobot } from 'react-icons/fa';
import AutoAwesomeMotionIcon from '@mui/icons-material/AutoAwesomeMotion';
import TextFieldsIcon from '@mui/icons-material/TextFields';
import ImageIcon from '@mui/icons-material/Image';
import MovieIcon from '@mui/icons-material/Movie';
import DescriptionIcon from '@mui/icons-material/Description';
import EditNoteIcon from '@mui/icons-material/EditNote';
import TuneIcon from '@mui/icons-material/Tune';
import AnalyticsIcon from '@mui/icons-material/Analytics';
import PsychologyIcon from '@mui/icons-material/Psychology';
import { MdOutlineEmail, MdMarkEmailRead } from 'react-icons/md';
import { MdManageHistory } from 'react-icons/md';
import { TbPackages } from 'react-icons/tb';

import { PLAN_TYPES } from './plan';

export const NAV_SIDE_BAR: ISideBar[] = [
    {
        icon: MdContentPaste,
        name: 'コンテンツ',
        path: '/contents',
        locks: [],
        permissions: [PLAN_TYPES.FREE, PLAN_TYPES.PLUS, PLAN_TYPES.ENTERPRISE, PLAN_TYPES.PRO, PLAN_TYPES.ADMIN],
    },
    {
        icon: FaDatabase,
        name: 'データ構造',
        path: '/structures',
        locks: [PLAN_TYPES.FREE, PLAN_TYPES.PLUS],
        permissions: [PLAN_TYPES.FREE, PLAN_TYPES.PLUS, PLAN_TYPES.ENTERPRISE, PLAN_TYPES.PRO, PLAN_TYPES.ADMIN],
    },
    {
        icon: MdPermMedia,
        name: 'メディア',
        path: '/images',
        locks: [],
        permissions: [PLAN_TYPES.FREE, PLAN_TYPES.PLUS, PLAN_TYPES.ENTERPRISE, PLAN_TYPES.PRO, PLAN_TYPES.ADMIN],
    },
    {
        icon: GrResources,
        name: '資源ファイル',
        path: '/resources',
        locks: [PLAN_TYPES.FREE],
        permissions: [PLAN_TYPES.FREE, PLAN_TYPES.PLUS, PLAN_TYPES.ENTERPRISE, PLAN_TYPES.PRO, PLAN_TYPES.ADMIN],
    },
    {
        icon: IoTerminal,
        name: 'プロンプト',
        path: '/prompts',
        locks: [],
        permissions: [PLAN_TYPES.FREE, PLAN_TYPES.PLUS, PLAN_TYPES.ENTERPRISE, PLAN_TYPES.PRO, PLAN_TYPES.ADMIN],
    },
    {
        icon: MdOutlineAutoAwesome,
        name: 'ナレッジ管理（RAG）',
        path: '/associate-ai',
        locks: [PLAN_TYPES.FREE],
        permissions: [PLAN_TYPES.FREE, PLAN_TYPES.PLUS, PLAN_TYPES.ENTERPRISE, PLAN_TYPES.PRO, PLAN_TYPES.ADMIN],
    },
    {
        icon: BiSolidColor,
        name: 'エネカラー',
        path: '/enecolors',
        locks: [PLAN_TYPES.FREE, PLAN_TYPES.PLUS],
        permissions: [PLAN_TYPES.FREE, PLAN_TYPES.PLUS, PLAN_TYPES.ENTERPRISE, PLAN_TYPES.PRO, PLAN_TYPES.ADMIN],
    },
    {
        icon: FaUserCog,
        name: 'User ロイド',
        path: '/user-roids',
        locks: [PLAN_TYPES.FREE, PLAN_TYPES.PLUS],
        permissions: [PLAN_TYPES.FREE, PLAN_TYPES.PLUS, PLAN_TYPES.ENTERPRISE, PLAN_TYPES.PRO, PLAN_TYPES.ADMIN],
    },
    {
        icon: FaUserPlus,
        name: 'メンタロイド',
        path: '/mentaloids',
        locks: [],
        permissions: [PLAN_TYPES.FREE, PLAN_TYPES.PLUS, PLAN_TYPES.ENTERPRISE, PLAN_TYPES.PRO, PLAN_TYPES.ADMIN],
    },
    {
        icon: TbCategoryFilled,
        name: 'カテゴリー',
        path: '/categories',
        locks: [],
        permissions: [PLAN_TYPES.ADMIN],
    },
    {
        icon: FaImage,
        name: 'バナー&ポップアップ',
        path: '/banner-popup',
        locks: [],
        permissions: [PLAN_TYPES.ADMIN],
    },
    {
        icon: MdOutlineEmail,
        name: 'サポート',
        path: '/inquiry',
        locks: [],
        permissions: [PLAN_TYPES.FREE, PLAN_TYPES.PLUS, PLAN_TYPES.PRO],
    },
    // {
    //     icon: TbPackages,
    //     name: 'パッケージ&プラン',
    //     path: '/package-plan',
    //     locks: [],
    //     permissions: [PLAN_TYPES.ADMIN],
    // },
    {
        icon: MdMarkEmailRead,
        name: 'サポート管理',
        path: '/inquiry-admin',
        locks: [],
        permissions: [PLAN_TYPES.ADMIN],
    },
    {
        icon: FaRobot,
        name: 'AIバージョン管理',
        path: '/ai-versions',
        locks: [],
        permissions: [PLAN_TYPES.ADMIN],
    },
    {
        icon: FaUsersGear,
        name: 'スタジオ一管理',
        path: '/studios',
        locks: [],
        permissions: [PLAN_TYPES.ADMIN],
    },
    {
        icon: MdManageHistory,
        name: 'キューブ履歴',
        path: '/cube-histories',
        locks: [],
        permissions: [PLAN_TYPES.FREE, PLAN_TYPES.PLUS, PLAN_TYPES.ENTERPRISE, PLAN_TYPES.PRO, PLAN_TYPES.ADMIN],
    },
];

export const NAV_SIDE_BAR_RIGHT: ISideBarRight[] = [
    { label: 'シーン', value: '7', icon: AutoAwesomeMotionIcon, locks: [] },
    { label: 'テキスト', value: '1', icon: TextFieldsIcon, locks: [] },
    // {label: 'Control', value: '3', locks: []},
    { label: '画像', value: '4', icon: ImageIcon, locks: [] },
    { label: '動画', value: '5', icon: MovieIcon, locks: [] },
    { label: 'スライド', value: '9', icon: DescriptionIcon, locks: [PLAN_TYPES.FREE] },
    { label: '入力', value: '6', icon: EditNoteIcon, locks: [PLAN_TYPES.FREE] },
    { label: '制御', value: '11', icon: TuneIcon, locks: [] },
    { label: '解析モデル', value: '2', icon: AnalyticsIcon, locks: [PLAN_TYPES.FREE, PLAN_TYPES.PLUS] },
    // {label: 'モーション', value: '8', icon: iconImg.motionIcon, locks: []},
    { label: '言語生成AI', value: '10', icon: PsychologyIcon, locks: [] },
    // {label: '画像生成AI', value: '12', icon: iconImg.imageAIIcon, locks: []},
    // {label: '動画生成AI', value: '13', icon: iconImg.videoAIIcon, locks: []},
    // {label: 'uRoid', value: '14', icon: iconImg.uRoidIcon, locks: []}
];
