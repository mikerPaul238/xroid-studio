import React from 'react';
import { Image, Tag, Tooltip } from 'antd';
import { ColumnsType } from 'antd/es/table';
import { Table } from 'antd';
import { PopupData } from '@src/types/types';
import { truncateString } from '@src/utils/common';
import dayjs from 'dayjs';
import { AiOutlineDelete, AiOutlineEdit } from 'react-icons/ai';
import { FiEye, FiEyeOff } from 'react-icons/fi';
import Link from 'next/link';

type Props = {
    dataSource: PopupData[] | [];
    loading?: boolean;
    onOpenEditor: (value: boolean) => void;
    onOpenDelete: (value: boolean) => void;
    onRow: (value: PopupData) => void;
    onStatus: (value: PopupData) => void;
};

export const formatTimestampInSeconds = (timestampInSeconds) => {
    const timestampInMilliseconds = timestampInSeconds * 1000;
    const date = new Date(timestampInMilliseconds);
    return dayjs(date).format('YYYY/MM/DD HH:mm');
};

function TablePopup({ dataSource, loading = false, onOpenEditor, onRow, onOpenDelete, onStatus }: Props) {
    const columns: ColumnsType<PopupData> = [
        {
            title: 'No',
            dataIndex: 'no',
            key: 'no',
            align: 'center',
            render: (_, __, index) => <span>{index + 1}</span>,
            width: 70,
        },
        {
            title: ' 画像',
            dataIndex: 'studio',
            key: 'studio',
            align: 'center',
            render: (_, record) => (
                <Image
                    width={100}
                    height={100}
                    src={record?.url}
                    className={`object-cover ${record?.isHidden ? 'opacity-50' : ''}`}
                    style={{ display: 'block', margin: '0 auto' }}
                />
            ),
        },
        {
            title: 'タイトル',
            dataIndex: 'type',
            key: 'type',
            align: 'center',
            render: (_, record) => <span>{truncateString(record?.title, 55)}</span>,
        },
        {
            title: 'ボタンのタイトル',
            dataIndex: 'type',
            key: 'titleButton',
            align: 'center',
            render: (_, record) => <span>{truncateString(record?.titleButton, 55)}</span>,
        },
        {
            title: 'リンク',
            dataIndex: 'type',
            key: 'url',
            align: 'center',
            render: (_, record) => (
                <Link target="_blank" className="text-blue-700" href={record?.pageUrl}>
                    {truncateString(record?.pageUrl, 40)}
                </Link>
            ),
        },
        {
            title: 'ステータス',
            dataIndex: 'isDeleted',
            key: 'isDeleted',
            render: (_, record) => (
                <>
                    {record?.isHidden ? (
                        <Tag className="py-1 px-3 font-bold">非公開</Tag>
                    ) : (
                        <Tag color="green" className="py-1 px-3 font-bold">
                            公開
                        </Tag>
                    )}
                </>
            ),
        },
        {
            title: '作成日',
            dataIndex: 'createdAt',
            key: 'createdAt',
            render: (_, record) => <span className="text-xs">{formatTimestampInSeconds(_.seconds)}</span>,
            width: 150,
        },
        {
            title: '操作',
            dataIndex: 'message',
            key: 'message',
            align: 'center',
            render: (_, record) => (
                <div className="flex justify-center ">
                    <div className="flex gap-1">
                        <Tooltip placement="top" title="表示">
                            <div className="rounded border-none p-1 cursor-pointer" onClick={() => onStatus(record)}>
                                {record?.isHidden ? (
                                    <FiEyeOff className="h-5 w-5 cursor-pointer text-gray-400" />
                                ) : (
                                    <FiEye className="h-5 w-5 cursor-pointer text-yellow-500" />
                                )}
                            </div>
                        </Tooltip>
                        <Tooltip placement="top" title="編集">
                            <div
                                className="rounded border-none  p-1 text-blue-600 cursor-pointer"
                                onClick={() => {
                                    onOpenEditor(true);
                                    onRow(record);
                                }}
                            >
                                <AiOutlineEdit className="h-5 w-5 fill-current" />
                            </div>
                        </Tooltip>
                        <Tooltip placement="top" title="削除">
                            <div
                                className="rounded border-none p-1 text-red-600 cursor-pointer"
                                onClick={() => {
                                    onOpenDelete(true);
                                    onRow(record);
                                }}
                            >
                                <AiOutlineDelete className="h-5 w-5 fill-current" />
                            </div>
                        </Tooltip>
                    </div>
                </div>
            ),
            width: 140,
        },
    ];
    return (
        <Table
            rowKey="id"
            columns={columns}
            dataSource={dataSource}
            pagination={false}
            size={'small'}
            className="w-full"
        />
    );
}

export default TablePopup;
