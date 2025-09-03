import React from 'react';
import CloseOutlinedIcon from '@mui/icons-material/CloseOutlined';
import { TextField } from '@mui/material';
import Dropdown from '@src/components/custom/Dropdown';
import { DATA_SELECT_STRUCTURE } from '@src/configs/constants';
import { Modal } from 'antd';

type Props = {
    open: boolean;
    setOpen: (value: boolean) => void;
    handleEditItemName: (e: any) => void;
    handleSelect: (e: any) => void;
    handleAddStructureItem: () => void;
    itemCreate: any;
};

const CreateParamModal = ({
    open,
    setOpen,
    handleEditItemName,
    handleSelect,
    handleAddStructureItem,
    itemCreate,
}: Props) => {
    return (
        <Modal
            centered
            open={open}
            title={'ストレージを追加'}
            okText={'保存'}
            onClose={() => setOpen(false)}
            onCancel={() => setOpen(false)}
            onOk={handleAddStructureItem}
        >
            <div className={`bg-[#F5F7FB] rounded-md mt-2 `}>
                <div className="relative">
                    <div className={`flex gap-4 p-3 justify-center`}>
                        <TextField
                            className={'w-[200px]'}
                            size={'small'}
                            multiline={false}
                            label={'変数名'}
                            value={itemCreate.fieldPath}
                            onChange={(e: any) => handleEditItemName(e)}
                        />

                        <Dropdown
                            className={''}
                            dataSelect={DATA_SELECT_STRUCTURE}
                            value={itemCreate.type}
                            onChange={(e) => handleSelect(e)}
                            minWidth={200}
                        />
                    </div>
                </div>
            </div>
        </Modal>
    );
};

export default CreateParamModal;
