import { AiOutlineEdit } from 'react-icons/ai';
import { Tag, Tooltip } from 'antd';
import React, { useState } from 'react';
import { ColumnsType } from 'antd/es/table';
import { Table } from 'antd';
import { QaDocTemplate } from '@src/types/qaDocTemplate';
import { MdDeleteOutline } from 'react-icons/md';
import { localeCompare } from '@src/utils/common';

interface Props {
    dataSource: QaDocTemplate[];
    loading: boolean;
    page: number;
    pageSize: number;
    setItem: (value: QaDocTemplate) => void;
    setOpenEdit: (value: boolean) => void;
    setOpenDelete: (value: boolean) => void;
    selectItem?: QaDocTemplate;
    handleSelectItem: (item: QaDocTemplate) => void;
    isHiden?: boolean;
}
const QaDocTable = ({
    dataSource,
    loading,
    pageSize,
    page,
    setOpenEdit,
    setOpenDelete,
    setItem,
    selectItem,
    handleSelectItem,
    isHiden,
}: Props) => {
    const [selectedRow, setSelectedRow] = useState(selectItem);
    function checkTypes(data: any) {
        const result = [];
        const { urls, ytlinks, gs_docs, spreadsheet_ids } = data;

        if (urls && urls.length > 0) {
            result.push('URL');
        }
        if (ytlinks && ytlinks.length > 0) {
            result.push('YOUTOBE');
        }
        if (gs_docs && gs_docs.length > 0) {
            result.push('FILE');
        }
        if (spreadsheet_ids && spreadsheet_ids.length > 0) {
            result.push('SHEET');
        }

        return result;
    }

    const getTypeClass = (type: string) => {
        switch (type) {
            case 'URL':
                return 'blue';
            case 'YOUTOBE':
                return 'red';
            case 'FILE':
                return 'orange';
            case 'SHEET':
                return 'green';
            default:
                'blue';
        }
    };

    const columns: ColumnsType<QaDocTemplate> = [
        {
            title: 'No',
            dataIndex: 'no',
            key: 'no',
            align: 'center',
            width: 50,
            render: (_, __, index) => <span>{(page - 1) * (pageSize ? pageSize : 0) + index + 1}</span>,
        },
        {
            title: 'タイトル',
            dataIndex: 'title',
            key: 'title',
            ellipsis: true,
            sorter: (a, b) => localeCompare(a?.title, b?.title),
        },
        {
            title: 'モデル',
            dataIndex: 'model',
            key: 'llmModel',
            render: (_, record: any) => <span>{record?.llmModel?.name}</span>,
            width: isHiden ? 100 : 150,
        },
        {
            title: 'バージョン',
            dataIndex: 'modelId',
            key: 'llmModel',
            render: (_, record: any) => <span>{record?.llmModel?.model}</span>,
            hidden: isHiden,
            width: 200,
        },
        {
            title: 'タイプ',
            dataIndex: 'type',
            key: 'type',
            align: 'center',
            render: (_, record) =>
                checkTypes(record).map((item, index) => (
                    <Tag className="my-[4px]" key={index} color={getTypeClass(item)}>
                        {item}
                    </Tag>
                )),
            hidden: isHiden,
            width: 150,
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
                                    setItem(record);
                                    setOpenEdit(true);
                                }}
                            >
                                <AiOutlineEdit className="h-5 w-5 fill-current" />
                            </div>
                        </Tooltip>
                        <Tooltip placement="top" title="削除">
                            <div
                                className="rounded border-none  p-2 text-red-600 cursor-pointer"
                                onClick={() => {
                                    setItem(record);
                                    setOpenDelete(true);
                                }}
                            >
                                <MdDeleteOutline className="h-5 w-5 fill-current" />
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
            className="w-full cursor-pointer"
            rowClassName={(record) => (record.id === selectedRow?.id ? 'bg-blue-100' : '')}
            onRow={(record) => ({
                onClick: () => {
                    setSelectedRow(record);
                    handleSelectItem(record);
                },
            })}
        />
    );
};

export default QaDocTable;
