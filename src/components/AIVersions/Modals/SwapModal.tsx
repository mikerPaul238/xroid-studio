import React, { useEffect, useMemo, useState } from 'react';
import { Modal, Select } from 'antd';
import LlmModelsApi, { DeleteParam, SwapParams } from '@src/common/commonApis/llmModelsApi';
import { LlmModel } from '@src/types/types';
import { toast } from 'react-toastify';
import FieldTitle from '@src/components/Common/Form/FieldTitle';
import StudioApi, { ListParams } from '@src/common/commonApis/studioApi';
import { findCommonElements } from '@src/utils/common';

type Props = {
    open: boolean;
    onClose: () => void;
    model: LlmModel;
    dataSource: LlmModel[];
};

function SwapModal({ open, onClose, model, dataSource }: Props) {
    const [aiBlockCount, setAiBlockCount] = useState();
    const [loading, setLoading] = useState<boolean>(false);
    const [selectedAi, setSelectedAi] = useState(null);
    const [studios, setStudios] = useState([]);
    const [selectedStudios, setSeletedStudios] = useState([]);
    const [confirmLoading, setConfirmLoading] = useState<boolean>(false);

    const options = useMemo(() => {
        return dataSource
            .filter((item) => !item.isDeleted && item.id !== model?.id)
            .map((item) => ({
                value: item.id,
                label: item.model,
            }));
    }, [dataSource, model]);

    const fetchStudio = async () => {
        let params: ListParams = {
            page: 1,
            size: 1000,
        };
        const response = await StudioApi.getList(params);
        const { items } = response;
        const options = items.map((item: any) => ({
            value: item.id,
            label: item?.name ?? item?.authorName,
        }));
        setStudios(options);
    };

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

    const handleSubmit = async () => {
        setConfirmLoading(true);
        const payload: SwapParams = {
            currentModelId: model?.id,
            newModelId: selectedAi,
            studioIds: selectedStudios,
        };

        await LlmModelsApi.swap(payload)
            .then(() => {
                toast.success('変更しました');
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

    const handleSelectStudios = (values: any) => {
        const array1 = studios.map((item) => item.value);
        const seleted = findCommonElements(array1, values);
        setSeletedStudios(seleted);
    };

    useEffect(() => {
        getAiBlockCount();
        fetchStudio();
        if (model) setSelectedAi(model.targetId ?? null);
    }, [model]);

    return (
        <Modal
            title="バージョン一を変更する"
            open={open}
            centered
            onOk={handleSubmit}
            onCancel={onClose}
            okButtonProps={{ disabled: !selectedAi }}
            className="modal-custom-delete"
            confirmLoading={confirmLoading}
            loading={loading}
        >
            <div>
                <h3 className="text-[18px] font-bold my-3">現在は{aiBlockCount}ブロックに使われています </h3>
                <div className="mb-1">
                    <FieldTitle name="現状バージョン" required />
                    <Select
                        placeholder="バージョン一を選択してください"
                        size="large"
                        className="w-full"
                        defaultValue={model.id}
                        disabled
                        options={[
                            {
                                value: model.id,
                                label: model.model,
                            },
                        ]}
                    />
                </div>
                <div className="mt-2">
                    <FieldTitle name="新しいバージョン" required />
                    <Select
                        value={selectedAi}
                        placeholder="バージョン一を選択してください"
                        size="large"
                        className="w-full"
                        options={options}
                        onChange={(e) => setSelectedAi(e)}
                    />
                    <p className="x-error">※新しいバージョンを選択して現状バージョンを置き換えます。</p>
                </div>
                <div className="mt-2">
                    <FieldTitle name="スタジオ" />
                    <Select
                        mode="tags"
                        placeholder="スタジオを選択してください"
                        size="large"
                        className="w-full"
                        options={studios}
                        onChange={handleSelectStudios}
                    />
                    <p className="x-error">※スタジオを選択した場合はそのユーザーのブロックのみを更新します</p>
                </div>
            </div>
        </Modal>
    );
}

export default SwapModal;
