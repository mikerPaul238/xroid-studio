import LlmModelsApi from '@src/common/commonApis/llmModelsApi';
import { LlmModel } from '@src/types/types';
import { Modal, Tag } from 'antd';
import React, { useEffect, useState } from 'react';
import { CheckCircleOutlined, CloseCircleOutlined, SyncOutlined } from '@ant-design/icons';

type TestModalProps = {
    open: boolean;
    onCancel: () => void;
    models: LlmModel[];
};

const TestModal: React.FC<TestModalProps> = ({ open, onCancel, models }) => {
    const [result, setResult] = useState<any>(models);

    const checkModelStatus = async (item: LlmModel) => {
        const params = {
            service_type: item.service_type,
            model: item.model,
        };
        const result = await LlmModelsApi.test(params);
        return {
            ...item,
            status: result?.status ? 'success' : 'error',
            message: result?.message,
        };
    };

    useEffect(() => {
        const newModels = models.map((item) => {
            return {
                ...item,
                status: 'processing',
                message: '',
            };
        });
        setResult(newModels);
        checkModelsStatus();
    }, []);

    const checkModelsStatus = async () => {
        const promises = models.map((model) => checkModelStatus(model));
        const newModels = await Promise.all(promises);
        setResult(newModels);
    };

    return (
        <>
            <Modal centered open={open} onCancel={onCancel} footer={null} title="すべてのモデルをチェック">
                <div>
                    {result.map((item: any) => (
                        <>
                            {item?.status === 'processing' && (
                                <Tag icon={<SyncOutlined spin />} color="processing" className="p-2 m-2">
                                    {item.model}
                                </Tag>
                            )}
                            {item?.status === 'success' && (
                                <Tag icon={<CheckCircleOutlined />} color="success" className="p-2 m-2">
                                    {item.model}
                                </Tag>
                            )}
                            {item?.status === 'error' && (
                                <Tag icon={<CloseCircleOutlined />} color="error" className="p-2 m-2">
                                    {item.model}
                                </Tag>
                            )}
                        </>
                    ))}
                </div>
            </Modal>
        </>
    );
};

export default TestModal;
