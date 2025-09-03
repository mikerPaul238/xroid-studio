import React from 'react';
import { ColumnsType } from 'antd/es/table';
import { Table, Tooltip } from 'antd';

import { AiOutlineDelete, AiOutlineEdit } from 'react-icons/ai';
import { formatNumberV1, localeCompare } from '@src/utils/common';
import { TActionType } from '../PackageTab';
import { Plan } from '@src/types/types';
import { getPlanName } from '@src/utils/studio';
import { getTimeLabelV2 } from '@src/constants/plan';

interface Props {
    dataSource: Plan[];
    loading: boolean;
    page: number;
    pageSize: number;
    setActionType: (action: TActionType) => void;
    onOpenDelete: (value: boolean) => void;
    onRow: (value: Plan) => void;
    setOpenEditor: (value: boolean) => void;
}
const TablePlan = ({
    dataSource,
    loading,
    page,
    pageSize,
    onRow,
    setOpenEditor,
    setActionType,
    onOpenDelete,
}: Props) => {
    const columns: ColumnsType<Plan> = [
        {
            title: 'No',
            dataIndex: 'no',
            key: 'no',
            align: 'center',
            render: (_, __, index) => <span>{(page - 1) * (pageSize ? pageSize : 0) + index + 1}</span>,
            width: 50,
        },
        {
            title: 'プラン名',
            dataIndex: 'name',
            key: 'name',
            render: (_, record) => <span>{getPlanName(record?.name)}</span>,
            sorter: (a, b) => localeCompare(a?.name, b.name),
        },
        {
            title: '説明',
            dataIndex: 'description',
            key: 'description',
            render: (_, record) => <span>{record?.description}</span>,
            sorter: (a, b) => localeCompare(a.description, b.description),
        },
        {
            title: '課金',
            dataIndex: 'amount',
            key: 'amount',
            render: (_, record) => <span>￥{formatNumberV1(record?.amount)}</span>,
            sorter: (a, b) => Number(a?.amount) - Number(b?.amount),
        },
        {
            title: '割引',
            dataIndex: 'discount',
            key: 'discount',
            align: 'center',
            render: (value, _) => <span>{value}%</span>,
            sorter: (a, b) => localeCompare(a.discount, b.discount),
        },
        {
            title: '時間期限',
            dataIndex: 'type',
            key: 'type',
            align: 'center',
            render: (value, _) => <span>{getTimeLabelV2(value)}</span>,
            sorter: (a, b) => localeCompare(a.type, b.type),
        },

        {
            title: '操作',
            align: 'center',
            width: 100,
            render: (_, record) => (
                <div className="flex gap-1">
                    <Tooltip placement="top" title="編集">
                        <div
                            className="rounded border-none p-1 text-blue-600 cursor-pointer"
                            onClick={() => {
                                onRow(record);
                                setOpenEditor(true);
                                setActionType('edit');
                            }}
                        >
                            <AiOutlineEdit className="h-5 w-5 fill-current" />
                        </div>
                    </Tooltip>
                    <Tooltip placement="top" title="削除">
                        <div
                            className="rounded border-none p-1 text-red-600 cursor-pointer"
                            onClick={() => {
                                onRow(record);
                                onOpenDelete(true);
                            }}
                        >
                            <AiOutlineDelete className="h-5 w-5 fill-current" />
                        </div>
                    </Tooltip>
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

export default TablePlan;
