import { Badge, Button, Table, Tag } from 'antd';
import React, { useMemo } from 'react';
import { LlmModel, TChatGpt } from '@src/types/types';
import { ColumnsType } from 'antd/es/table';
import { TActionType } from '..';
import { LLM_MODELS } from '@src/constants/llmModels';
import dayjs from 'dayjs';
import useAllOpenAIModels from '@src/hooks/useAllOpenAIModels';

type OpenAIModalProps = {
    setOpenEditor: (value: boolean) => void;
    setActionType: (type: TActionType) => void;
    setRowSelect: (value: LlmModel) => void;
};

const OpenAITable: React.FC<OpenAIModalProps> = ({ setOpenEditor, setActionType, setRowSelect }) => {
    const { data, isLoading } = useAllOpenAIModels();

    const handleCreate = (record: TChatGpt) => {
        setOpenEditor(true);
        setActionType('create');
        setRowSelect({
            name: record.id,
            model: record.id,
            context: '',
            service_type: LLM_MODELS.CHATGPT,
            index: 0,
            inputPrice: 0,
            outputPrice: 0,
        });
    };

    const modelUsedCount = useMemo(() => {
        let models = [];
        if (data) {
            models = data.filter((item: TChatGpt) => item.used);
        }
        return models.length;
    }, [data, isLoading]);

    const checkMarkNew = (record: TChatGpt) => {
        const created = record?.created;
        if (!created) return false;
        const today = dayjs(new Date());
        const newDate = dayjs(dayjs.unix(created).format('YYYY-MM-DD'));
        const day = today.diff(newDate, 'day');
        if (day >= 0 && day <= 30) return true;
        return false;
    };

    const columns: ColumnsType<TChatGpt> = [
        {
            title: 'No',
            dataIndex: 'no',
            key: 'no',
            align: 'center',
            render: (_, __, index) => <span>{index + 1}</span>,
            width: 80,
        },
        {
            title: 'バージョン一',
            dataIndex: 'id',
            key: 'id',
            sorter: (a, b) => a.id.localeCompare(b.id),
            render: (_, record) => (
                <div>
                    {record.id} {checkMarkNew(record) && <Badge className="ml-2" count={'new'} />}
                </div>
            ),
        },
        {
            title: 'タイプ',
            dataIndex: 'object',
            key: 'object',
            sorter: (a, b) => a.object.localeCompare(b.object),
            width: 100,
        },
        {
            title: '所有者',
            dataIndex: 'owned_by',
            key: 'owned_by',
            sorter: (a, b) => a.owned_by.localeCompare(b.owned_by),
            width: 150,
        },
        {
            title: '作成日',
            dataIndex: 'created',
            key: 'created',
            sorter: (a, b) => a.created - b.created,
            render: (value) => <span>{dayjs.unix(value).format('YYYY-MM-DD HH:mm')}</span>,
            width: 180,
        },
        {
            title: '',
            dataIndex: 'used',
            key: 'used',
            render: (value, record) => (
                <div className="flex justify-items-center items-center">
                    {value ? (
                        <Tag color="success" className="py-1 px-3 font-bold">
                            使用中
                        </Tag>
                    ) : (
                        <Button onClick={() => handleCreate(record)} type="primary">
                            追加
                        </Button>
                    )}
                </div>
            ),
            width: 90,
        },
    ];

    return (
        <>
            <div>
                <div className="flex justify-between items-center mb-1">
                    <div className="text-xs font-bold ml-2">
                        使用中: {modelUsedCount}/{data?.length || 0}モデル
                    </div>
                    <div className="text-xs">{data?.length || 0}件</div>
                </div>
                <Table
                    rowKey="id"
                    columns={columns}
                    dataSource={data}
                    pagination={false}
                    loading={isLoading}
                    className="w-full"
                    scroll={{ y: 55 * 6 }}
                />
            </div>
        </>
    );
};

export default OpenAITable;
