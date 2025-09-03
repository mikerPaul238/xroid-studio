import { CubeHistory } from '@src/types/types';
import React from 'react';
import { Descriptions, Modal } from 'antd';
import type { DescriptionsProps } from 'antd';
import { getTransactionLabel, getTransactionMessage } from '@src/constants/cubeHistory';
import classNames from 'classnames';
import { PAY_TYPE } from '@src/configs/constants';
import { formatNumber } from '@src/utils/common';
import CubeIcon from '@src/components/Icons/CubeIcon';
import dayjs from 'dayjs';
import Link from 'next/link';
import { ROIDEMIA_URL, USER_NOT_LOGIN } from '@src/constants';
import { useAppSelector } from '@src/redux/store';
import { PLAN_TYPES } from '@src/constants/plan';

type DetailModalProps = {
    open: boolean;
    onCancel: () => void;
    value: CubeHistory | null;
};

const DetailModal: React.FC<DetailModalProps> = ({ open, onCancel, value }) => {
    const studio = useAppSelector((state) => state.studioReducer.studio);
    const items: DescriptionsProps['items'] = [
        {
            key: '1',
            label: 'スタジオ名',
            children: value?.studio?.name ?? value?.studio?.authorName,
            span: 1,
        },
        {
            key: '2',
            label: 'ユーザー',
            children: value?.user?.displayName ?? USER_NOT_LOGIN,
            span: 2,
        },
        {
            key: '3',
            label: 'コンテンツ名',
            children: value?.content && ([PLAN_TYPES.ENTERPRISE].includes(studio?.plan) ? <span className="text-blue-700">{value?.content?.title}</span> : <Link
                target="_blank"
                className="text-blue-700"
                href={`${ROIDEMIA_URL}/u/${value?.studio?.studioId ? value?.studio?.studioId : value?.authorId}/c/${value?.contentId}`}
            >
                {value?.content?.title}
            </Link>
            ),
            span: 1,
        },
        {
            key: '4',
            label: '章名',
            children: value?.content && ([PLAN_TYPES.ENTERPRISE].includes(studio?.plan) ? <span className="text-blue-700">{value?.chapter?.title}</span> : <Link
                target="_blank"
                className="text-blue-700"
                href={`${ROIDEMIA_URL}/u/${value?.studio?.studioId ? value?.studio?.studioId : value?.authorId}/c/${value?.contentId}/s/${value?.chapterId}`}
            >
                {value?.chapter?.title}
            </Link>
            ),
            span: 2,
        },
        {
            key: '5',
            label: 'メールアドレス',
            children: value?.email,
            span: 1,
        },
        {
            key: '6',
            label: 'キューブ残数',
            children: (
                <div className="flex  justify-center justify-items-center items-center gap-1">
                    <CubeIcon className="w-[16px] h-[16px]" />
                    <span className="text-darkBlue font-bold ">{formatNumber(value?.updatedTotal)}</span>
                </div>
            ),
            span: 2,
        },
        {
            key: '7',
            label: 'インプット',
            children: value?.promptTokenCount,
            span: 1,
        },
        {
            key: '8',
            label: 'アウトプット',
            children: value?.completionTokenCount,
            span: 2,
        },
        {
            key: '9',
            label: '入力価格',
            children: value?.llmModel?.inputPrice,
            span: 1,
        },
        {
            key: '10',
            label: '出力価格',
            children: value?.llmModel?.outputPrice,
            span: 2,
        },
        {
            key: '11',
            label: 'バージョン',
            children: value?.llmModel?.model,
            span: 1,
        },
        {
            key: '12',
            label: 'キューブの量',
            children: (
                <span
                    className={classNames('', {
                        'text-red-500': value.actionType == PAY_TYPE.paid,
                        'text-green-500': value.actionType == PAY_TYPE.charged,
                    })}
                >
                    {value.actionType == PAY_TYPE.charged ? '+' : '-'} {Number(value.amount)}
                </span>
            ),
            span: 2,
        },
        {
            key: '13',
            label: 'アクション名',
            children: getTransactionLabel(value?.type),
            span: 1,
        },
        {
            key: '14',
            label: '登録日時',
            children: dayjs(value?.createdAt).format('YYYY/MM/DD HH:mm'),
            span: 2,
        },
        {
            key: '15',
            label: 'メモ',
            children: value?.memo,
            span: 1,
        },
        {
            key: '16',
            label: '表示メッセージ',
            children: getTransactionMessage(value, ([PLAN_TYPES.ENTERPRISE].includes(studio?.plan))),
            span: 2,
        },
    ];

    return (
        <>
            <Modal centered open={open} title="キューブ履歴の詳細" onCancel={onCancel} footer={null} width={900}>
                <Descriptions bordered items={items} />
            </Modal>
        </>
    );
};

export default DetailModal;
