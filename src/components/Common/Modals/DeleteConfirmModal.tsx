import React from 'react';
import { Modal, Result } from 'antd';

type Props = {
    open: boolean;
    onClose: () => void;
    onSubmit?: () => void;
    title?: string;
    disabled?: boolean;
};

function DeleteConfirmModal({
    open,
    onClose,
    onSubmit,
    title = '削除してもよろしいですか？',
    disabled = false,
}: Props) {
    return (
        <Modal
            open={open}
            centered
            onOk={onSubmit}
            onCancel={onClose}
            okButtonProps={{ disabled: disabled }}
            className="modal-custom-delete"
        >
            <Result title={<span className="text-[18px] font-bold">{title}</span>} />
        </Modal>
    );
}

export default DeleteConfirmModal;
