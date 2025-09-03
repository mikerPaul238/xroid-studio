import React from 'react';
import { Modal, Result } from 'antd';

interface Props {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: () => void;
    label: string | React.ReactNode;
}

const DeleteModel = ({ label, isOpen, onClose, onSubmit }: Props) => {
    return (
        <>
            <Modal open={isOpen} centered onOk={onSubmit} onCancel={onClose} className="modal-custom-delete">
                <Result title={<span className="text-[18px] font-bold">{label}</span>} />
            </Modal>
        </>
    );
};

export default DeleteModel;
