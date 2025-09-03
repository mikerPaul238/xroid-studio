import { Prompt } from '@src/types/prompt';
import Prompts from '..';
import { Modal } from 'antd';

interface Props {
    open: boolean;
    onClose: () => void;
    onSelect: (value: Prompt) => void;
}

const PromptSelectModal = ({ open, onClose, onSelect }: Props) => {
    return (
        <Modal centered open={open} onCancel={onClose} title="プロンプトを選ぶ" footer={null} width={1200}>
            <Prompts action="select" onSelect={onSelect} />
        </Modal>
    );
};

export default PromptSelectModal;
