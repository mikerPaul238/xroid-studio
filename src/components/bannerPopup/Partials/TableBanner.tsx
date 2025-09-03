import React from 'react';
import { FiExternalLink, FiEyeOff, FiEye } from 'react-icons/fi';
import { AiOutlineDelete, AiOutlineEdit } from 'react-icons/ai';
import { Image, Tag } from 'antd';
import { ColumnsType } from 'antd/es/table';
import { Table, Tooltip } from 'antd';
import { BannerData } from '@src/types/types';
import Link from 'next/link';
import { formatTimestampInSeconds } from './TablePopup';
import openNewTab from '@src/utils/other/openNewTab';

type Props = {
    dataSource: BannerData[] | [];
    loading?: boolean;
    onOpenEditor: (value: boolean) => void;
    onOpenDelete: (value: boolean) => void;
    onRow: (value: BannerData) => void;
    onStatus: (value: BannerData) => void;
};

function TableBanner({ dataSource, loading = false, onOpenEditor, onRow, onOpenDelete, onStatus }: Props) {
    const columns: ColumnsType<BannerData> = [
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
            key: 'image',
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
            title: 'URL',
            dataIndex: 'type',
            key: 'type',
            align: 'center',
            ellipsis: true,
            render: (_, record) => (
                <Link target="_blank" className="text-blue-700" href={record?.pageUrl}>
                    {record?.pageUrl}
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
                        <Tag className="px-3 py-1 font-bold">非公開</Tag>
                    ) : (
                        <Tag color="green" className="px-3 py-1 font-bold">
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
            key: 'action',
            align: 'center',
            render: (_, record) => (
                <div className="flex justify-center ">
                    <div className="flex gap-1">
                        <Tooltip placement="top" title="プレビュー">
                            <div
                                className="p-1 text-green-600 border-none rounded cursor-pointer"
                                onClick={() => openNewTab(record?.pageUrl)}
                            >
                                <FiExternalLink className="w-5 h-5" />
                            </div>
                        </Tooltip>
                        <Tooltip placement="top" title="表示">
                            <div className="p-1 border-none rounded cursor-pointer" onClick={() => onStatus(record)}>
                                {record?.isHidden ? (
                                    <FiEyeOff className="w-5 h-5 text-gray-400 cursor-pointer" />
                                ) : (
                                    <FiEye className="w-5 h-5 text-yellow-500 cursor-pointer" />
                                )}
                            </div>
                        </Tooltip>
                        <Tooltip placement="top" title="編集">
                            <div
                                className="p-1 text-blue-600 border-none rounded cursor-pointer"
                                onClick={() => {
                                    onOpenEditor(true);
                                    onRow(record);
                                }}
                            >
                                <AiOutlineEdit className="w-5 h-5 fill-current" />
                            </div>
                        </Tooltip>
                        <Tooltip placement="top" title="削除">
                            <div
                                className="p-1 text-red-600 border-none rounded cursor-pointer"
                                onClick={() => {
                                    onOpenDelete(true);
                                    onRow(record);
                                }}
                            >
                                <AiOutlineDelete className="w-5 h-5 fill-current" />
                            </div>
                        </Tooltip>
                    </div>
                </div>
            ),
            width: 140,
        },
    ];

    return (
        <>
            <Table
                rowKey="id"
                columns={columns}
                loading={loading}
                dataSource={dataSource}
                pagination={false}
                size="small"
                className="w-full"
            />
        </>
    );
}

export default TableBanner;
