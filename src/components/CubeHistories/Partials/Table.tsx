import React from 'react';
import { ColumnsType } from 'antd/es/table';
import { Table, Tooltip } from 'antd';
import { PAY_TYPE } from '@src/configs/constants';
import dayjs from 'dayjs';
import classNames from 'classnames';
import { CubeHistory } from '@src/types/types';
import { getTransactionLabel, getTransactionMessage } from '@src/constants/cubeHistory';
import CubeIcon from '@src/components/Icons/CubeIcon';
import { formatNumber, formatNumberV1, localeCompare, sortDate } from '@src/utils/common';
import { IoEye } from 'react-icons/io5';
import { USER_NOT_LOGIN } from '@src/constants';
import { useAppSelector } from '@src/redux/store';
import { PLAN_TYPES } from '@src/constants/plan';

interface Props {
    dataSource: CubeHistory[];
    loading: boolean;
    page: number;
    pageSize: number;
    onRow: (value: CubeHistory) => void;
    onDetail: (value: boolean) => void;
}
const CubeHistoryTable = ({ dataSource, loading, page, pageSize, onRow, onDetail }: Props) => {
    const studio = useAppSelector((state) => state.studioReducer.studio);
    const columns: ColumnsType<any> = [
        {
            title: 'No',
            dataIndex: 'no',
            key: 'no',
            align: 'center',
            render: (_, __, index) => <span>{(page - 1) * (pageSize ? pageSize : 0) + index + 1}</span>,
            width: 70,
        },
        {
            title: 'スタジオ名',
            dataIndex: 'studio',
            key: 'studio',
            render: (_, record) => (
                <span className="text-xs">{record?.studio?.name ?? record?.studio?.authorName}</span>
            ),
            hidden: ![PLAN_TYPES.ADMIN].includes(studio?.plan),
        },
        {
            title: 'ユーザー',
            dataIndex: 'user',
            key: 'user',
            render: (_, record) => <span className="text-xs">{record?.user?.displayName ?? USER_NOT_LOGIN}</span>,
            sorter: (a, b) =>
                localeCompare(a.user?.displayName ?? USER_NOT_LOGIN, b.user?.displayName ?? USER_NOT_LOGIN),
        },
        {
            title: 'アクション名',
            dataIndex: 'type',
            key: 'type',
            render: (text, _) => <span>{getTransactionLabel(text)}</span>,
            hidden: [PLAN_TYPES.ENTERPRISE].includes(studio?.plan),
        },
        {
            title: '表示メッセージ',
            dataIndex: 'message',
            key: 'message',
            render: (_, record) => <div className="text-xs">{getTransactionMessage(record)}</div>,
        },
        {
            title: 'モデル',
            dataIndex: 'model',
            key: 'model',
            align: 'center',
            render: (_, record) => <span className="text-xs">{record?.llmModel?.name}</span>,
        },
        {
            title: 'バージョン',
            dataIndex: 'model',
            key: 'model',
            align: 'center',
            render: (_, record) => <span className="text-xs">{record?.llmModel?.model}</span>,
        },
        {
            title: 'インプット',
            dataIndex: 'promptTokenCount',
            key: 'promptTokenCount',
            align: 'center',
            hidden: ![PLAN_TYPES.ENTERPRISE].includes(studio?.plan),
        },
        {
            title: 'アウトプット',
            dataIndex: 'completionTokenCount',
            key: 'completionTokenCount',
            align: 'center',
            hidden: ![PLAN_TYPES.ENTERPRISE].includes(studio?.plan),
        },
        {
            title: 'キューブの量',
            dataIndex: 'amount',
            key: 'amount',
            align: 'center',
            render: (_, record) => (
                <span
                    className={classNames('', {
                        'text-red-500': record.actionType == PAY_TYPE.paid,
                        'text-green-500': record.actionType == PAY_TYPE.charged,
                    })}
                >
                    {record.actionType == PAY_TYPE.charged ? '+' : '-'} {formatNumberV1(_)}
                </span>
            ),
            sorter: (a, b) => Number(a.amount) - Number(b.amount),
            hidden: [PLAN_TYPES.ENTERPRISE].includes(studio?.plan),
        },
        {
            title: 'キューブ残数',
            dataIndex: 'updatedTotal',
            key: 'updatedTotal',
            align: 'center',
            render: (value, __) => (
                <div className="flex  justify-start items-center gap-1">
                    <div className="w-[20px] h-[20px]">
                        <CubeIcon />
                    </div>
                    <span className="text-darkBlue font-bold ">{formatNumber(value)}</span>
                </div>
            ),
            sorter: (a, b) => Number(a.updatedTotal) - Number(b.updatedTotal),
            hidden: [PLAN_TYPES.ENTERPRISE].includes(studio?.plan),
        },
        {
            title: '登録日時',
            dataIndex: 'createdAt',
            key: 'createdAt',
            render: (text) => <span className="text-xs">{dayjs(text).format('YYYY/MM/DD HH:mm')}</span>,
            width: 150,
            sorter: (a, b) => sortDate(a.createdAt, b.createdAt),
        },
        {
            title: '操作',
            key: 'action',
            align: 'center',
            width: 120,
            render: (_, record) => (
                <div className="flex justify-center ">
                    <div className="flex gap-1">
                        <Tooltip placement="top" title="詳細">
                            <div
                                className="rounded border-none  p-1 text-green-600 cursor-pointer"
                                onClick={() => {
                                    onRow(record);
                                    onDetail(true);
                                }}
                            >
                                <IoEye className="h-5 w-5 fill-current" />
                            </div>
                        </Tooltip>
                    </div>
                </div>
            ),
        },
    ];
    return (
        <Table
            rowKey="id"
            columns={columns}
            dataSource={dataSource}
            pagination={false}
            size={'small'}
            loading={loading}
            className="w-full"
        />
    );
};

export default CubeHistoryTable;
