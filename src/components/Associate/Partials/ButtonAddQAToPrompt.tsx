import React, { useEffect, useMemo, useState } from 'react';
import { Button } from '@mui/material';
import QaDocList from '@src/components/Associate';
import OpenAIGPTModal from '@src/components/Associate/Modals/OpenAIGPTModal';
import AddIcon from '@mui/icons-material/Add';
import { useAtom } from 'jotai/index';
import { userAtomWithStorage } from '@src/store/atom/user.atom';
import { QaDocTemplate } from '@src/types/qaDocTemplate';
import { BlockPrompt, BlockPromptInput, BlockWithoutCharPrompt, BlockWithoutCharPromptInput } from '@src/types/block';
import { cloneDeep } from 'lodash';
import { blocksAtom } from '@src/store/atom/blocks.atom';
import { PLAN_TYPES } from '@src/constants/plan';
import { useAppSelector } from '@src/redux/store';
import LookIcon from '../../Icons/LookIcon';
import classNames from 'classnames';
import { MULTI_TURN_PROMPT, SINGLE_TURN_AI_PROMPT, SINGLE_TURN_PROMPT, SYSTEM_PROMPT } from '@src/configs/constants';
import AssociateService from '@src/common/commonApis/asscociateAIApi';
import { Modal } from 'antd';

type props = {
    selectedQaItem: QaDocTemplate;
    setSelectedQaItem: React.Dispatch<React.SetStateAction<QaDocTemplate>>;
    block?: BlockPrompt | BlockPromptInput | BlockWithoutCharPrompt | BlockWithoutCharPromptInput;
};

function ButtonAddQaToPrompt({ selectedQaItem, setSelectedQaItem, block }: props) {
    const [userInfo] = useAtom<any>(userAtomWithStorage);
    const [openCreateQAModal, setOpenCreateQAModal] = useState<boolean>(false);
    const [openQaDocsModal, setOpenQaDocsModal] = useState<boolean>(false);
    const [blocks, setBlocks] = useAtom(blocksAtom);
    const studio = useAppSelector((state) => state.studioReducer.studio);

    const isLooked = useMemo(() => {
        if ([SYSTEM_PROMPT, SINGLE_TURN_PROMPT, SINGLE_TURN_AI_PROMPT, MULTI_TURN_PROMPT].includes(block.type)) {
            return [PLAN_TYPES.FREE].includes(studio?.plan);
        } else {
            return [PLAN_TYPES.FREE, PLAN_TYPES.PLUS].includes(studio?.plan);
        }
    }, [studio]);

    useEffect(() => {
        if (block?.data?.qaId) {
            getDocumentById(block?.data?.qaId);
        }
    }, [block?.data?.qaId]);

    const handleOpenQaDocsModal = () => {
        if (isLooked) return;
        setOpenQaDocsModal(true);
        if (block?.data?.qaId) {
            getDocumentById(block?.data?.qaId);
        } else {
            setSelectedQaItem(null);
        }
    };

    const getDocumentById = async (id: string) => {
        await AssociateService.getById(id).then(({ data }) => {
            setSelectedQaItem(data);
        });
    };

    const handleCloseSelectQaDocsModal = () => {
        setOpenQaDocsModal(false);
        if (block?.data?.qaId) {
            getDocumentById(block?.data?.qaId);
        } else {
            setSelectedQaItem(null);
        }
    };
    const handleSubmitQaDocsModal = () => {
        setOpenQaDocsModal(false);
        if (selectedQaItem) {
            const _blocks = cloneDeep(blocks);
            const index = _blocks?.findIndex((item) => item.id === block?.id);
            _blocks[index].data = {
                ..._blocks[index].data,
                qaId: selectedQaItem?.id,
            };
            setBlocks(_blocks);
        }
    };

    return (
        <div className={'flex flex-col'}>
            <Button
                variant="contained"
                size={'small'}
                onClick={handleOpenQaDocsModal}
                startIcon={<AddIcon />}
                endIcon={isLooked && <LookIcon className="w-4 h-4" />}
                className={classNames('h-8 w-full', {
                    disable: isLooked,
                })}
            >
                データ連携 AI
            </Button>
            <Modal
                centered
                open={openQaDocsModal}
                title="ナレッジ管理（RAG）"
                onCancel={() => handleCloseSelectQaDocsModal()}
                onOk={() => handleSubmitQaDocsModal()}
                okText="選択して追加"
                width={700}
            >
                <QaDocList
                    selectItem={selectedQaItem}
                    handleSelectItem={(item) => setSelectedQaItem(item)}
                    userId={userInfo?.id}
                    isHidenHeader
                />
            </Modal>
            <OpenAIGPTModal
                openModal={openCreateQAModal}
                isUpdate={false}
                setOpenModel={setOpenCreateQAModal}
                userId={userInfo?.id}
            />
        </div>
    );
}

export default ButtonAddQaToPrompt;
