import { type DraggableProvided } from 'react-beautiful-dnd';
import MotionAndVoiceComponent from '@src/components/custom/chapter/MotionAndVoiceComponent';
import React, { useMemo, useState } from 'react';
import { cloneDeep, isArray, isFunction } from 'lodash';
import { useAtom, useSetAtom } from 'jotai';
import { blocksAtom, readWriteBlocksAtom } from '@src/store/atom/blocks.atom';
import { ListMotionPose } from '@src/components/Mentaloids/ListMotionPose';
import { ModalListMotionPose } from '@src/components/Mentaloids/modal/ModalListMotionPose';
import { useMotionPose } from '@src/hooks/useMotionPose';
import Modal from '@src/components/custom/Modal';
import Bubble from '@src/components/Mentaloids/base/Bubble';
import { useVoices } from '@src/hooks/useVoices';
import { useModal } from '@src/hooks/useModal';
import { AudioModal } from '@src/components/Mentaloids/modal';
import { BLOCK_USE_VOICE } from '@src/configs/constants';
import { Block } from '@src/types/block';
import { setIsVoiceCharacter } from '@src/common/setIsVoiceCharacter';
import { CircularProgress } from '@mui/material';
import { disableSoundAtom } from '@src/store/atom/disableSound.atom';

interface Props {
    block: Block;
    index: number;
    provided: DraggableProvided;
    style: Object;
    handleItemSelection: (id: string, event: React.MouseEvent<HTMLDivElement, MouseEvent>) => void;
    children: React.ReactNode;
    isHistory?: boolean;
}

export const DraggableWrapper = ({
    block,
    index,
    provided,
    style,
    handleItemSelection,
    children,
    isHistory,
}: Props) => {
    const [openModalMotion, setOpenModalMotion] = useState(false);
    const [openModalVoice, setOpenModalVoice] = useState(false);
    const [blocks, setBlocks] = useAtom(blocksAtom);
    const [selectedMotionId, setSelectedMotionId] = useState<string>('');
    const [selectedVoiceId, setSelectedVoiceId] = useState<string>('');
    const [selectedCharId, setSelectedCharId] = useState<string>('');
    const { poses, motions, loading } = useMotionPose(selectedCharId);
    const { voices, loadingVoice } = useVoices(selectedCharId);
    const { isOpenModal, toggleOpenModal } = useModal();
    const selectedChar = useMemo(
        () => block?.characters?.find((c) => c.id === selectedCharId),
        [block?.characters, selectedCharId]
    );
    const updateBlocks = useSetAtom(readWriteBlocksAtom);
    const [audio, setAudio] = useState(new Audio());
    const [disableSound] = useAtom(disableSoundAtom);

    const handleClickMotion = (charId: string) => {
        setOpenModalMotion(true);
        const char = block?.characters?.find((c) => c.id === charId);
        setSelectedMotionId(char?.motionId ?? '');
        setSelectedCharId(charId);
    };
    const handleSelectMotion = (id: string) => {
        setSelectedMotionId(id);
    };

    const handleClickVoice = (charId: string) => {
        setOpenModalVoice(true);
        const char = block?.characters?.find((c) => c.id === charId);
        setSelectedVoiceId(char?.voiceId ?? '');
        setSelectedCharId(charId);
    };
    const handleSaveMotion = () => {
        // setMotionUrl(selectedMotionUrl)
        const _characters = cloneDeep(block?.characters);
        const idx = _characters.findIndex((c) => c.id === selectedCharId);
        _characters[idx].motionId = selectedMotionId;

        const _blocks = cloneDeep(blocks);
        _blocks[index].characters = [..._characters];
        setBlocks(_blocks);

        setOpenModalMotion(false);
        setSelectedCharId('');
        setSelectedMotionId('');
    };

    const handleSaveVoice = () => {
        const _characters = cloneDeep(block?.characters);
        const idx = _characters.findIndex((c) => c.id === selectedCharId);
        _characters[idx].voiceId = selectedVoiceId;

        const _blocks = cloneDeep(blocks);
        _blocks[index].characters = [..._characters];
        setBlocks(_blocks);

        setOpenModalVoice(false);
        setSelectedCharId('');
        setSelectedVoiceId('');
    };
    const handleClickAvatar = (charId: string) => {
        setIsVoiceCharacter({ updateBlocks, block, charId });
    };

    const isShowedCharacter = useMemo(() => {
        if (!BLOCK_USE_VOICE.includes(block?.type)) {
            return null;
        }

        return block?.characters?.find((c) => c?.isShow && c?.isAction);
    }, [block?.characters]);

    return (
        <div
            {...provided.draggableProps}
            {...provided.dragHandleProps}
            className={`group !border-none !outline-none ${isHistory ? 'pointer-events-none' : ''}`}
            ref={provided.innerRef}
            style={style}
            onMouseDown={(e) => e.currentTarget.focus({ preventScroll: true })}
            onClick={(event) => handleItemSelection(block?.id, event)}
        >
            <div className={'flex gap-1'}>
                {children}
                {isShowedCharacter && (
                    <MotionAndVoiceComponent
                        key={'action_character_' + isShowedCharacter?.id}
                        char={isShowedCharacter}
                        handleClickMotion={handleClickMotion}
                        handleClickBubble={handleClickVoice}
                        handleClickAvatar={handleClickAvatar}
                        block={block}
                        setSelectedVoiceId={setSelectedVoiceId}
                        selectedVoiceId={selectedVoiceId}
                    />
                )}
            </div>
            <ModalListMotionPose
                setSelectedCharId={setSelectedCharId}
                openModal={openModalMotion}
                setOpenModal={setOpenModalMotion}
                setSelectedMotionId={setSelectedMotionId}
                selectedMotionId={selectedMotionId}
                handleSubmit={handleSaveMotion}
            >
                <ListMotionPose
                    handleSelectMotion={handleSelectMotion}
                    selectedMotionId={selectedMotionId}
                    poses={poses}
                    motions={motions}
                    loading={loading}
                />
            </ModalListMotionPose>
            <Modal
                open={openModalVoice}
                setOpen={setOpenModalVoice}
                title={'ヴォイス'}
                onClose={() => {
                    setOpenModalVoice(false);
                    isFunction(setSelectedCharId) && setSelectedCharId('');
                    isFunction(setSelectedVoiceId) && setSelectedVoiceId('');
                }}
                onSubmit={handleSaveVoice}
                titlePosition={'center'}
                actionPosition={'center'}
                handleClose={() => {
                    setOpenModalVoice(false);
                    isFunction(setSelectedCharId) && setSelectedCharId('');
                    isFunction(setSelectedVoiceId) && setSelectedVoiceId('');
                }}
                // isDisabled={!Boolean(selectedMotionId)}
            >
                {!loadingVoice ? (
                    <div className={`flex flex-wrap overflow-y-auto gap-6 p-6 justify-start`}>
                        {voices?.map((voice, index) => (
                            <Bubble
                                toggleOpenModal={toggleOpenModal}
                                key={index}
                                textVoice={voice}
                                selectedChar={selectedChar}
                                selectedVoiceId={selectedVoiceId}
                                setSelectedVoiceId={setSelectedVoiceId}
                                voiceId={voice.id}
                                className={`${selectedVoiceId === voice.id && 'border-shade-blue'}`}
                                classNameArrow={`${selectedVoiceId === voice.id && 'border-t-shade-blue'}`}
                                isCircle={true}
                                isInChapters={true}
                                audio={audio}
                                setAudio={setAudio}
                                disabled={disableSound}
                            />
                        ))}
                    </div>
                ) : (
                    <div className={'w-full flex justify-center'}>
                        <CircularProgress />
                    </div>
                )}
            </Modal>
            <AudioModal isOpen={isOpenModal} handleClose={toggleOpenModal} selectedChar={selectedChar} />
        </div>
    );
};
