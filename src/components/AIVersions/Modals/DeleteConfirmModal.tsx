import React, { useEffect, useMemo, useState } from 'react';
import { Modal, Result, Select } from 'antd';
import LlmModelsApi, { DeleteParam } from '@src/common/commonApis/llmModelsApi';
import { LlmModel } from '@src/types/types';
import { toast } from 'react-toastify';
import FieldTitle from '@src/components/Common/Form/FieldTitle';
import Item from 'antd/es/list/Item';

type Props = {
    open: boolean;
    onClose: () => void;
    model: LlmModel;
    dataSource: LlmModel[];
    onRefresh: () => void;
};

function DeleteConfirmModal({ open, onClose, model, dataSource, onRefresh }: Props) {
    const [aiBlockCount, setAiBlockCount] = useState();
    const [loading, setLoading] = useState<boolean>(false);
    const [selectedAi, setSelectedAi] = useState(null);
    const [confirmLoading, setConfirmLoading] = useState<boolean>(false);
    const options = useMemo(() => {
        return dataSource
            .filter((item) => !item.isDeleted && item.id !== model?.id)
            .map((item) => ({
                value: item.id,
                label: item.model,
            }));
    }, [dataSource, model]);

    const getAiBlockCount = async () => {
        try {
            if (model?.id) {
                setLoading(true);
                const resp = await LlmModelsApi.checkList(model?.id);
                setAiBlockCount(resp.data.aiBlockCount);
            }
        } catch (err) {
            console.log(err);
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteLlmModel = async () => {
        setConfirmLoading(true);
        const payload: DeleteParam = {
            currentModelId: model?.id,
        };

        if (aiBlockCount) payload.newModelId = selectedAi;

        await LlmModelsApi.remove(payload)
            .then(() => {
                toast.success('削除しました');
                onRefresh();
                onClose();
            })
            .catch((error) => {
                if (error instanceof Error) {
                    toast.error(error.message);
                } else {
                    toast.error('システムが発生しました');
                }
            })
            .finally(() => {
                setConfirmLoading(false);
            });
    };

    useEffect(() => {
        getAiBlockCount();
    }, [model]);

    return (
        <Modal
            title="バージョン一を削除しますか？"
            open={open}
            centered
            onOk={handleDeleteLlmModel}
            onCancel={onClose}
            okButtonProps={{ disabled: !!aiBlockCount && !selectedAi }}
            className="modal-custom-delete"
            confirmLoading={confirmLoading}
            loading={loading}
        >
            <div>
                <Result
                    status="warning"
                    title={
                        <>
                            {!!aiBlockCount ? (
                                <div className="text-[18px] font-bold">
                                    現在は{aiBlockCount}ブロックに使われています{' '}
                                </div>
                            ) : (
                                <div className="text-[18px] font-bold">{model?.model}を削除してもよろしいですか？</div>
                            )}
                        </>
                    }
                />
                {!!aiBlockCount && (
                    <div>
                        <FieldTitle name="新しいバージョン" required />
                        <Select
                            placeholder="バージョン一を選択してください"
                            size="large"
                            className="w-full"
                            options={options}
                            onChange={(e) => setSelectedAi(e)}
                        />
                        <p className="x-error">※新しいバージョンを選択して現状バージョンを置き換えます。</p>
                    </div>
                )}
            </div>
        </Modal>
    );
}

export default DeleteConfirmModal;
