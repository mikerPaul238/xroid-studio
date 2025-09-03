import { cloneDeep } from 'lodash';
import { CharacterBlock } from '@src/types/types';
import { AllBlockType, Block } from '@src/types/block';

interface Props {
    updateBlocks: React.Dispatch<React.SetStateAction<Block>>;
    block: AllBlockType;
    charId: string;
}

export const setIsVoiceCharacter = ({ updateBlocks, block, charId }: Props): AllBlockType => {
    const _block = cloneDeep(block);
    let newCharacters: CharacterBlock[] = [];
    _block.characters.forEach((c) => {
        newCharacters.push({
            ...c,
            isVoice: c.id === charId ? !c.isVoice : false,
        });
    });
    _block.characters = newCharacters;
    updateBlocks(_block);
    return _block;
};

export const setIsActionCharacter = ({ updateBlocks, block, charId }: Props): AllBlockType => {
    const _block = cloneDeep(block);
    let newCharacters: CharacterBlock[] = [];
    _block.characters.forEach((c) => {
        newCharacters.push({
            ...c,
            isVoice: c.id === charId ? !c.isAction : false,
            isAction: c.id === charId ? !c.isAction : false,
        });
    });
    _block.characters = newCharacters;
    updateBlocks(_block);
    return _block;
};
