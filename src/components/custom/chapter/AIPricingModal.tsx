import { Modal } from '@mui/material';
import useLLMModels from '@src/hooks/useLLMModels';
import React, { Fragment } from 'react';
import { IoClose } from 'react-icons/io5';
import Divider from '@mui/material/Divider';
import { CURRENCY_DEFAULT, UNIT_PRICE_DEFAULT } from '@src/constants/llmModels';

interface AIPricingModal {
    activeAI: string;
    isOpen: boolean;
    onClose: () => void;
}

const AIPricingModal: React.FC<AIPricingModal> = ({ activeAI, isOpen, onClose }) => {
    const { modelList = {}, loadingModels } = useLLMModels();

    return (
        <Modal open={isOpen} onClose={onClose} className="flex items-center justify-center">
            <div className="border-[1px] border-[#8e7bcc] bg-[#f7f1fe] py-5 px-7 rounded-lg flex flex-col w-[400px]">
                <div className="relative flex justify-center">
                    <span className="font-bold text-black">AIの自動利用の設定</span>
                    <button onClick={onClose} className="absolute top-0 right-0 cursor-pointer reset-button">
                        <IoClose className="text-2xl text-black" />
                    </button>
                </div>

                <div className="grid grid-cols-2 px-4 mt-6 text-xs text-black gap-y-4 gap-x-2 max-h-[80vh] overflow-hidden overflow-y-auto overflow-y-scroll scrollbar-thin scrollbar-thumb-blue-500">
                    {Object.keys(modelList).map(
                        (key) =>
                            modelList?.[key]?.models?.length > 0 && (
                                <Fragment key={key}>
                                    <Divider className="col-span-2">
                                        <span className="text-lg font-bold">{modelList[key].name}</span>
                                    </Divider>
                                    <span className="font-semibold cols-col-span-1 text-[13px]">AIのモデル</span>

                                    <span className="font-semibold cols-col-span-1 text-[13px]">必要エネキューブ</span>
                                    {modelList?.[key]?.models?.map((model) => (
                                        <Fragment key={model.id}>
                                            <span className="col-span-1">{`${model.name} ${model.context && '(' + model.context + ')'}`}</span>

                                            <span className="col-span-1">{`${model.inputPrice}${model.currency ?? CURRENCY_DEFAULT} / ${model.unitPrice ?? UNIT_PRICE_DEFAULT}`}</span>
                                        </Fragment>
                                    ))}
                                </Fragment>
                            )
                    )}
                </div>
            </div>
        </Modal>
    );
};

export default AIPricingModal;
