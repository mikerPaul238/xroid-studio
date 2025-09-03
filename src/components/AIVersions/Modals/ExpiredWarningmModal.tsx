'use client';
import { LlmModel } from '@src/types/types';
import { Button, Modal, Result } from 'antd';
import React from 'react';
import { create } from 'zustand';
import { OpenAIOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';

interface IExpiredWarning {
    open: (model: LlmModel) => void;
    close: () => void;
    isOpen: boolean;
    model: LlmModel | null;
}

export const useExpiredWarning = create<IExpiredWarning>((set) => ({
    isOpen: false,
    open: (model: LlmModel) => set({ isOpen: true, model: model }),
    close: () => set({ isOpen: false, model: null }),
    model: null,
}));

const ExpiredWarningmModal = () => {
    const { close, isOpen, model } = useExpiredWarning();

    return (
        <Modal centered open={isOpen} onCancel={close} footer={null} className="modal-custom-warning">
            <Result
                icon={<OpenAIOutlined />}
                title={<div className="font-bold">バージョンが変更しましょう！</div>}
                subTitle={`現状バージョンは${dayjs(model?.expired).format('YYYY年MM月DD日')}まで終了となります。完了後は管理者により自動で新しいバージョンが指定されますので、バージョン変更をお願いいたします。`}
                extra={
                    <Button onClick={close} type="primary">
                        はい、わかった
                    </Button>
                }
            />
        </Modal>
    );
};

export default ExpiredWarningmModal;
