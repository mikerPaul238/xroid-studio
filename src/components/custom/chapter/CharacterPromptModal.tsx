import { Button, Modal } from '@mui/material';
import { MULTI_TURN_PROMPT, SINGLE_TURN_AI_PROMPT, SINGLE_TURN_PROMPT, SYSTEM_PROMPT } from '@src/configs/constants';
import { useCharacters } from '@src/hooks/useCharacters';
import { blocksAtom } from '@src/store/atom/blocks.atom';
import classNames from 'classnames';
import { useAtom } from 'jotai';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { create } from 'zustand';

interface CharacterPromptModalProps {
    isOpen: boolean;
    open: (blockId: string) => void;
    close: () => void;
    blockId: string;
}

export const useCharacterPrompt = create<CharacterPromptModalProps>((set) => ({
    isOpen: false,
    open: (blockId) =>
        set({
            isOpen: true,
            blockId,
        }),
    close: () =>
        set({
            blockId: '',
            isOpen: false,
        }),
    blockId: '',
}));

const CharacterPromptModal = () => {
    const { characters } = useCharacters();
    const { isOpen, close, blockId } = useCharacterPrompt();
    const [blocks, setBlocks] = useAtom(blocksAtom);

    const charactersHasPrompt = useMemo(() => characters?.filter((char) => char.characterPrompt1), [characters]);

    const [characterIdSelected, setCharacterIdSelected] = useState<string>('');

    useEffect(() => {
        if (!isOpen) {
            setCharacterIdSelected('');
        }
    }, [isOpen]);

    const handleSelectChar = useCallback((charId: string) => {
        setCharacterIdSelected(charId);
    }, []);

    const handleChangeCharPrompt = () => {
        if (!characterIdSelected) return;

        const character = charactersHasPrompt?.find((char) => char.id === characterIdSelected);

        if (!character) return;
        const newBlocks = blocks.map((block) => {
            if (block.id == blockId) {
                let newBlock = {
                    ...block,
                    data: {
                        ...block.data,
                        prompt: character.characterPrompt1,
                    },
                };
                switch (block?.type) {
                    case MULTI_TURN_PROMPT:
                    case SINGLE_TURN_PROMPT:
                    case SINGLE_TURN_AI_PROMPT:
                        newBlock.data.adminPrompt1 = character.characterPrompt1;
                        break;
                    case SYSTEM_PROMPT:
                        newBlock.data.prompt = character.characterPrompt1;
                        break;
                    default:
                }
                return newBlock;
            }
            return block;
        });

        setBlocks(newBlocks);

        close();
    };

    return (
        <Modal open={isOpen} onClose={close} className="flex items-center justify-center">
            <div className="flex flex-col px-5 py-5 bg-white rounded-md w-[400px] text-black">
                <h2 className="block mx-auto mt-0 font-bold text-[16px] text-center">キャラプロンプトを選ぶ</h2>

                <div className="flex flex-col gap-y-2 max-h-[400px] overflow-hidden overflow-y-auto">
                    {charactersHasPrompt?.map((char) => (
                        <button
                            key={char.id}
                            className={classNames(
                                'flex gap-x-3 bg-[#ececec] rounded-sm py-1 px-2 outline-none border-none text-black items-center cursor-pointer hover:bg-[#b6b6b6] transition-all',
                                char.id === characterIdSelected && 'bg-[#1565c0] text-white'
                            )}
                            onClick={() => handleSelectChar(char.id)}
                        >
                            <img src={char.avatar} alt="" className="w-10 h-10 rounded-full" />
                            <div className="flex flex-col justify-between py-1">
                                <span className="text-base">{char.name}</span>
                                <span>{char.characterPrompt1}</span>
                            </div>
                        </button>
                    ))}
                </div>

                <Button
                    onClick={handleChangeCharPrompt}
                    disabled={!characterIdSelected}
                    className="w-[100px] mx-auto text-xs mt-5 font-bold text-white rounded-md bg-[#1565c0] border-none outline-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                >
                    選択
                </Button>
            </div>
        </Modal>
    );
};

export default CharacterPromptModal;
