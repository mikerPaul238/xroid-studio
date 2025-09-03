import { Button, Table, Tag } from 'antd';
import React, { useMemo } from 'react';
import { LlmModel, TGemini } from '@src/types/types';
import { ColumnsType } from 'antd/es/table';
import { TActionType } from '..';
import { LLM_MODELS } from '@src/constants/llmModels';
import useAllGeminiModels from '@src/hooks/useAllGeminiModels';

type OpenAIModalProps = {
    setOpenEditor: (value: boolean) => void;
    setActionType: (type: TActionType) => void;
    setRowSelect: (value: LlmModel) => void;
};

const GeminiTable: React.FC<OpenAIModalProps> = ({ setOpenEditor, setActionType, setRowSelect }) => {
    const { data, isLoading } = useAllGeminiModels();

    const handleCreate = (record: TGemini) => {
        setOpenEditor(true);
        setActionType('create');
        setRowSelect({
            name: record.displayName,
            model: record.id,
            context: '',
            service_type: LLM_MODELS.GEMINI,
            index: 0,
            inputPrice: 0,
            outputPrice: 0,
        });
    };

    const modelUsedCount = useMemo(() => {
        let models = [];
        if (data) {
            models = data.filter((item: TGemini) => item.used);
        }
        return models.length;
    }, [data, isLoading]);

    const columns: ColumnsType<TGemini> = [
        {
            title: 'No',
            dataIndex: 'no',
            key: 'no',
            align: 'center',
            render: (_, __, index) => <span>{index + 1}</span>,
            width: 70,
        },
        {
            title: 'バージョン一',
            dataIndex: 'id',
            key: 'id',
            sorter: (a, b) => a.id.localeCompare(b.id),
            render: (_, record) => <div>{record.id}</div>,
            width: 200,
        },
        {
            title: 'モデル',
            dataIndex: 'displayName',
            key: 'displayName',
            sorter: (a, b) => a.displayName.localeCompare(b.displayName),
            width: 150,
        },
        {
            title: '説明',
            dataIndex: 'description',
            key: 'description',
            render: (value, record) => (
                <div className="text-xs">
                    {value}
                    {record?.supportedGenerationMethods.length && (
                        <div className="mt-1">
                            {record?.supportedGenerationMethods.map((tag, index) => (
                                <Tag bordered={false} color="processing" className="m-1" key={index}>
                                    {tag}
                                </Tag>
                            ))}
                        </div>
                    )}
                </div>
            ),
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
                    scroll={{ y: 60 * 5 }}
                />
            </div>
        </>
    );
};

export default GeminiTable;
