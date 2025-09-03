import React, { useEffect, useState } from 'react';
import CardCustom from '@src/components/custom/CardCustom';
import { useAtomValue } from 'jotai';
import { BlockAssociateAI, DataAssociateAI } from '@src/types/block';
import { chapterErrorAtom } from '@src/store/atom/chapterError.atom';
import { Chapter } from '@src/types/types';
import AssociateAiComp from '@src/components/Associate/Partials/AssociateAiComp';
import { QaDocTemplate } from '@src/types/qaDocTemplate';
import { useAtom } from 'jotai/index';
import { userAtomWithStorage } from '@src/store/atom/user.atom';
import QaDocList from '@src/components/Associate';
import Modal from '@src/components/custom/Modal';
import { blocksAtom } from '@src/store/atom/blocks.atom';
import { cloneDeep } from 'lodash';
import AssociateService from '@src/common/commonApis/asscociateAIApi';

type props = {
    block: BlockAssociateAI;
    onChange?: (p: any) => void;
    onDelete: () => void;
    onCopy: () => void;
    isShowAddButton: boolean;
    handleMultiCopy: (item: any) => void;
    handleGetIndex: () => void;
    chapter: Chapter;
};
//*TODO: add type for block.data (if customer want to change logic)

function QaBlockTemplate({
    block,
    onDelete,
    onCopy,
    isShowAddButton,
    handleMultiCopy,
    handleGetIndex,
    chapter,
}: props) {
    const chapterError = useAtomValue(chapterErrorAtom);
    const [userInfo] = useAtom<any>(userAtomWithStorage);
    const [selectedQaItem, setSelectedQaItem] = useState<QaDocTemplate>({});
    const [openQaDocsModal, setOpenQaDocsModal] = useState<boolean>(false);
    const [blocks, setBlocks] = useAtom(blocksAtom);

    useEffect(() => {
        if (block?.data?.id) {
            getDocumentById(block?.data?.id);
        }
    }, [block?.data?.id]);

    const getDocumentById = async (id: string) => {
        await AssociateService.getById(id).then(({ data }) => {
            setSelectedQaItem(data);
        });
    };

    const handleSubmitQaDocsModal = () => {
        const newBlocks = cloneDeep(blocks);
        const newBlock = newBlocks.find((item) => item.id === block.id);
        const newBlockData = newBlock?.data as DataAssociateAI;
        newBlockData.id = selectedQaItem?.id || '';
        setBlocks(newBlocks);
        setOpenQaDocsModal(false);
    };

    const handleCloseQaDocsModal = () => {
        setOpenQaDocsModal(false);
        setSelectedQaItem(selectedQaItem);
    };

    return (
        <div>
            <CardCustom
                isCopy={true}
                onCopy={onCopy}
                block={block}
                isShowAddButton={isShowAddButton}
                handleMultiCopy={handleMultiCopy}
                handleGetIndex={handleGetIndex}
                onDelete={onDelete}
                title={'Q&A_Doc'}
                color={'#74AA9C'}
                className={`border-2 border-solid border-[#74AA9C] min-w-[400px] max-w-[400px] 2xl:min-w-[600px] 2xl:max-w-[600px] w-full ${(chapterError.hasVersionUserChoice || chapterError.hasVersionSetting) && 'border-red-500'}`}
            >
                <div className={'pt-3'}>
                    <AssociateAiComp
                        item={selectedQaItem}
                        inBlock={true}
                        // onEdit={() => openEdit()}
                        width={'w-full'}
                    />
                </div>
                <Modal
                    open={openQaDocsModal}
                    setOpen={setOpenQaDocsModal}
                    title="ナレッジ管理（RAG）"
                    handleClose={() => handleCloseQaDocsModal()}
                    onSubmit={() => handleSubmitQaDocsModal()}
                    btnSubmit={'選択して追加'}
                    isDisabled={!selectedQaItem}
                    dividers={false}
                    btnCancel={''}
                    actionPosition={'center'}
                >
                    <div className={'px-5'}>
                        <QaDocList
                            selectItem={selectedQaItem}
                            handleSelectItem={(item) => setSelectedQaItem(item)}
                            userId={userInfo?.id}
                        />
                    </div>
                </Modal>
            </CardCustom>
        </div>
    );
}

export default QaBlockTemplate;
