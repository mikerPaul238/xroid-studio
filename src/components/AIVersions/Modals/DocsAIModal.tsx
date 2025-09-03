import { Modal } from 'antd';
import React, { useState } from 'react';
import { LlmModel } from '@src/types/types';
import { TActionType } from '..';
import { getModelLabel, LLM_MODELS } from '@src/constants/llmModels';
import type { TabsProps } from 'antd';
import { Tabs } from 'antd';
import OpenAITable from '../Partials/OpenAITable';
import GeminiTable from '../Partials/GeminiTable';

type OpenAIModalProps = {
    open: boolean;
    onClose: () => void;
    setOpenEditor: (value: boolean) => void;
    setActionType: (type: TActionType) => void;
    setRowSelect: (value: LlmModel) => void;
};

const DocsAIModal: React.FC<OpenAIModalProps> = ({ open, onClose, setOpenEditor, setActionType, setRowSelect }) => {
    const [tab, setTab] = useState<string>(LLM_MODELS.CHATGPT);
    const items: TabsProps['items'] = [
        {
            key: LLM_MODELS.CHATGPT,
            label: getModelLabel(LLM_MODELS.CHATGPT),
            children: (
                <OpenAITable setOpenEditor={setOpenEditor} setActionType={setActionType} setRowSelect={setRowSelect} />
            ),
        },
        {
            key: LLM_MODELS.GEMINI,
            label: getModelLabel(LLM_MODELS.GEMINI),
            children: (
                <GeminiTable setOpenEditor={setOpenEditor} setActionType={setActionType} setRowSelect={setRowSelect} />
            ),
        },
    ];

    const onChange = (key: string) => {
        setTab(key);
    };

    return (
        <>
            <Modal
                centered
                open={open}
                onCancel={onClose}
                footer={null}
                width={900}
            >
                <Tabs defaultActiveKey={tab} items={items} onChange={onChange} />
            </Modal>
        </>
    );
};

export default DocsAIModal;
