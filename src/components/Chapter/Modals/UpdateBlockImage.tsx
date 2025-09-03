import ImageTabContent from '@src/components/custom/chapter/tabPanel/ImageTabContent';
import { Modal } from 'antd';
import { useState } from 'react';

type Props = {
    isUpdate: boolean;
    setIsUpdate: React.Dispatch<React.SetStateAction<boolean>>;
    selectImageBlock: (block: any) => void;
};

const BlockImageUpdate = ({ isUpdate, setIsUpdate, selectImageBlock }: Props) => {
    const [imagesData, setImagesData] = useState<any>([]);

    const handleChangeImage = async (e) => {};

    return (
        <Modal
            className="modal-block-image"
            footer={[]}
            title={<p className="pb-[12px]">アップデート</p>}
            open={isUpdate}
            onCancel={() => setIsUpdate(false)}
        >
            <ImageTabContent
                isShowModal={isUpdate}
                imagesData={imagesData}
                setImagesData={setImagesData}
                handleChangeImage={handleChangeImage}
                onAddBlock={selectImageBlock}
                isUpdateBlock={true}
            />
        </Modal>
    );
};

export default BlockImageUpdate;
