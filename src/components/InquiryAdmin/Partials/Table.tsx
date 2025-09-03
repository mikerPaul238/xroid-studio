import React, { useState } from 'react';
import { ColumnsType } from 'antd/es/table';
import { Table, Tooltip } from 'antd';
import { Inquiry } from '@src/types/types';
import { getInquiryType } from '@src/constants/inquiry';
import dayjs from 'dayjs';
import { AiOutlineEdit } from 'react-icons/ai';
import { localeCompare, sortDate } from '@src/utils/common';

interface Props {
    dataSource: Inquiry[];
    loading: boolean;
    page: number;
    pageSize: number;
    onRow: (Inquiry) => void;
    setIsEditModal: (boolean) => void;
}
const InquiryAdminTable = ({ dataSource, loading, page, pageSize, onRow, setIsEditModal }: Props) => {
    const columns: ColumnsType<Inquiry> = [
        {
            title: 'No',
            dataIndex: 'no',
            key: 'no',
            align: 'center',
            render: (_, __, index) => <span>{(page - 1) * (pageSize ? pageSize : 0) + index + 1}</span>,
            width: 50,
        },
        {
            title: 'お名前',
            dataIndex: 'name',
            key: 'name',
            render: (_, record) => (
                <span>
                    {record?.familyName}
                    {record?.givenName}
                </span>
            ),
            sorter: (a, b) => localeCompare(a?.familyName, b.familyName),
        },
        {
            title: 'メールアドレス',
            dataIndex: 'email',
            key: 'email',
            sorter: (a, b) => localeCompare(a.email, b.email),
        },
        {
            title: 'カテゴリ',
            dataIndex: 'type',
            key: 'type',
            align: 'center',
            render: (value) => <span>{getInquiryType(value)}</span>,
            sorter: (a, b) => Number(a?.type) - Number(b?.type),
        },
        {
            title: 'お問い合わせ内容',
            dataIndex: 'reasons',
            key: 'reasons',
            align: 'center',
            sorter: (a, b) => localeCompare(a.reasons, b.reasons),
        },
        {
            title: '備考',
            dataIndex: 'memo',
            key: 'memo',
            align: 'center',
            sorter: (a, b) => localeCompare(a.memo, b.memo),
        },
        {
            title: '作成日',
            dataIndex: 'createdAt',
            key: 'createdAt',
            render: (value) => <span>{dayjs(value).format('YYYY-MM-DD HH:mm')}</span>,
            sorter: (a, b) => sortDate(a.createdAt, b.createdAt),
        },
        {
            title: '操作',
            align: 'center',
            render: (_, record) => (
                <Tooltip placement="top" title="編集">
                    <div
                        className="rounded border-none  p-2 text-blue-600 cursor-pointer"
                        onClick={() => {
                            onRow(record);
                            setIsEditModal(true);
                        }}
                    >
                        <AiOutlineEdit className="h-5 w-5 fill-current" />
                    </div>
                </Tooltip>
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

export default InquiryAdminTable;
