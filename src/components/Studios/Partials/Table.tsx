import { AiOutlineEdit } from 'react-icons/ai';
import { Tag, Tooltip } from 'antd';
import React from 'react';
import { ColumnsType } from 'antd/es/table';
import { Table } from 'antd';
import { Studio } from '@src/types/types';
import { getPlanClass, getPlanName } from '@src/utils/studio';
import CubeIcon from '@src/components/Icons/CubeIcon';
import { formatNumber } from '@src/utils/common';
import { FcPlus } from 'react-icons/fc';
import dayjs from 'dayjs';

interface Props {
    dataSource: Studio[];
    loading: boolean;
    page: number;
    pageSize: number;
    onOpenEditor: (value: boolean) => void;
    onOpenDetail: (value: boolean) => void;
    onOpenSetCube: (value: boolean) => void;
    onRow: (value: Studio) => void;
}
const StudioTable = ({
    dataSource,
    loading,
    page,
    pageSize,
    onOpenEditor,
    onOpenDetail,
    onOpenSetCube,
    onRow,
}: Props) => {
    const columns: ColumnsType<Studio> = [
        {
            title: 'No',
            dataIndex: 'no',
            key: 'no',
            align: 'center',
            render: (_, __, index) => <span>{(page - 1) * (pageSize ? pageSize : 0) + index + 1}</span>,
            width: 50,
        },
        {
            title: 'スタジオ名',
            dataIndex: 'name',
            key: 'name',
        },
        {
            title: '著者名',
            dataIndex: 'authorName',
            key: 'authorName',
        },
        {
            title: 'メールアドレス',
            dataIndex: 'email',
            key: 'email',
        },
        {
            title: 'キューブ',
            dataIndex: 'energyCube',
            key: 'energyCube',
            align: 'center',
            render: (value) => (
                <div className="flex  justify-center justify-items-center items-center gap-1">
                    <CubeIcon className="w-[16px] h-[16px]" />
                    <span className="text-darkBlue font-bold ">{formatNumber(value)}</span>
                </div>
            ),
            sorter: (a, b) => a.energyCube - b.energyCube,
        },
        {
            title: 'プラン',
            dataIndex: 'plan',
            key: 'plan',
            align: 'center',
            width: 100,
            render: (plan) => <Tag color={getPlanClass(plan)}>{getPlanName(plan)}</Tag>,
            sorter: (a, b) => a.plan.localeCompare(b.plan),
        },
        {
            title: '有効期限',
            dataIndex: 'expired',
            key: 'expired',
            align: 'center',
            width: 120,
        },
        {
            title: '組織',
            dataIndex: 'organization',
            key: 'organization',
        },
        {
            title: '操作',
            key: 'action',
            align: 'center',
            width: 120,
            render: (_, record) => (
                <div className="flex justify-center">
                    <div className="flex gap-1">
                        <Tooltip placement="top" title="編集">
                            <div
                                className="rounded border-none  p-2 text-blue-600 cursor-pointer"
                                onClick={() => {
                                    onRow(record);
                                    onOpenEditor(true);
                                }}
                            >
                                <AiOutlineEdit className="h-5 w-5 fill-current" />
                            </div>
                        </Tooltip>
                        <Tooltip placement="top" title="キューブプラス">
                            <div
                                className="rounded border-none  p-2 text-blue-600 cursor-pointer"
                                onClick={() => {
                                    onRow(record);
                                    onOpenSetCube(true);
                                }}
                            >
                                <FcPlus className="h-5 w-5 fill-current" />
                            </div>
                        </Tooltip>
                    </div>
                </div>
            ),
        },
    ];

    const getClass = (record: Studio) => {
        const expired = record?.expired;
        if (!expired) return '';
        const today = dayjs(new Date());
        const deadline = dayjs(expired);
        const day = deadline.diff(today, 'day');
        if (day >= 0 && day <= 7) return 'ant-table-row-warning';
        if (day < 0) return 'ant-table-row-expired';
        return ''
    };

    return (
        <Table
            rowKey="id"
            columns={columns}
            dataSource={dataSource}
            pagination={false}
            size={'small'}
            loading={loading}
            className="w-full"
            rowClassName={(record) => `data-row ${getClass(record)}`}
        />
    );
};

export default StudioTable;
