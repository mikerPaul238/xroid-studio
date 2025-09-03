import React from 'react';
import { ColumnsType } from 'antd/es/table';
import { Badge, Table, Tooltip } from 'antd';
import { Package } from '@src/types/types';

import { AiOutlineDelete, AiOutlineEdit } from 'react-icons/ai';
import { formatNumberV1, localeCompare } from '@src/utils/common';
import { TActionType } from '../PackageTab';

interface Props {
    dataSource: Package[];
    loading: boolean;
    page: number;
    pageSize: number;
    setActionType: (action: TActionType) => void;
    onOpenDelete: (value: boolean) => void;
    onRow: (value: any) => void;
    setOpenEditor: (value: boolean) => void;
}

const TablePackage = ({
    dataSource,
    loading,
    page,
    pageSize,
    onRow,
    setOpenEditor,
    setActionType,
    onOpenDelete,
}: Props) => {
    const columns: ColumnsType<Package> = [
        {
            title: 'No',
            dataIndex: 'no',
            key: 'no',
            align: 'center',
            render: (_, __, index) => <span>{(page - 1) * (pageSize ? pageSize : 0) + index + 1}</span>,
            width: 50,
        },
        {
            title: 'ラベル',
            dataIndex: 'label',
            key: 'label',
            render: (_, record) => (
                <div>
                    <div>{record?.label}</div>
                    <div className="flex gap-3">
                        {record?.isFree && <Badge color="red" count="無料" />}
                        {record?.isCampaign && <Badge color="cyan" count="キャンペン" />}
                    </div>
                </div>
            ),
            sorter: (a, b) => localeCompare(a.label, b.label),
        },
        {
            title: '課金',
            dataIndex: 'amount',
            key: 'amount',
            render: (_, record) => <span>￥{formatNumberV1(record?.amount)}</span>,
            sorter: (a, b) => localeCompare(a?.amount, b.amount),
        },
        {
            title: 'キューブ',
            dataIndex: 'cube',
            key: 'cube',
            render: (_, record) => <span>{formatNumberV1(record?.cube)}</span>,
            sorter: (a, b) => Number(a?.cube) - Number(b?.cube),
        },
        {
            title: 'キューブプラス',
            dataIndex: 'cubePlus',
            key: 'cubePlus',
            align: 'center',
            render: (_, record) => <span>{formatNumberV1(record?.cubePlus)}</span>,
            sorter: (a, b) => localeCompare(a.cubePlus, b.cubePlus),
        },
        {
            title: 'App Store製品',
            dataIndex: 'appStoreProduct',
            key: 'appStoreProduct',
            render: (_, record) => <span>{record?.appStoreProduct}</span>,
            sorter: (a, b) => localeCompare(a.appStoreProduct, b.appStoreProduct),
        },
        {
            title: 'Google Store製品',
            dataIndex: 'googleStoreProduct',
            key: 'googleStoreProduct',
            align: 'center',
            sorter: (a, b) => localeCompare(a.googleStoreProduct, b.googleStoreProduct),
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

export default TablePackage;
