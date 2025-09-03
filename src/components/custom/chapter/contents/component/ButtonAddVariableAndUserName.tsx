import React, { useMemo } from 'react';
import { Button } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { cloneDeep } from 'lodash';
import { useSetAtom } from 'jotai';
import { readWriteBlocksAtom } from '@src/store/atom/blocks.atom';
import {
    BlockPrompt,
    BlockText,
    BlockUroidCharPrompt,
    BlockURoidDescription,
    Enecolor,
    GroupStruct,
    GroupTextV2,
} from '@src/types/block';
import {
    ENECOLOR_RANK_IMG_V2,
    ENECOLOR_RANK_TEXT,
    ENECOLOR_RANK_TEXT_V2,
    INPUT_ENECOLOR_IMAGE,
    INPUT_ENECOLOR_TEXT,
    MULTI_TURN_PROMPT,
    PROMPT_TYPES,
    SINGLE_TURN_AI_PROMPT,
    SINGLE_TURN_PROMPT,
    SYSTEM_PROMPT,
    TEXT_V2,
    UROID_CHARPROMPT,
    UROID_DES,
} from '@src/configs/constants';
import { DataStructure, DataStructureItem } from '@src/types/types';
import { useAtom } from 'jotai/index';
import { typeOfNewEnecolorBlockAtom } from '@src/store/atom/typeOfNewEnecolorBlock.atom';
import classNames from 'classnames';
import LookIcon from '@src/components/Icons/LookIcon';
import { useAppSelector } from '@src/redux/store';
import { PLAN_TYPES } from '@src/constants/plan';

type Props = {
    inputRef: React.MutableRefObject<HTMLInputElement> | null;
    block: BlockText | BlockUroidCharPrompt | BlockURoidDescription;
    structuresInChapter: DataStructure[];
    setChapterStructItems: (items: DataStructureItem[]) => void;
    setDraftText: (text: string) => void;
    setOpenDialogStructDetail: (open: boolean) => void;
    type?: string;
    disabled?: boolean;
    selectedGroupsStruct: GroupStruct[];
    selectedGroupsText: GroupTextV2[];
    focusInput?: string;
    setFocusInput?: React.Dispatch<React.SetStateAction<string>>;
    setDummyOutputText?: React.Dispatch<
        React.SetStateAction<{
            characterPrompt1: string;
            adminPrompt1: string;
            userInput: string;
            adminPrompt2: string;
            characterPrompt2: string;
        }>
    >;
    setField?: React.Dispatch<React.SetStateAction<string>>;
    selectedEnecolors?: Enecolor[];
    setDraftEnecolors?: React.Dispatch<React.SetStateAction<Enecolor[]>>;
};

function ButtonAddVariableAndUserName({
    inputRef,
    block,
    setDraftText,
    setOpenDialogStructDetail,
    type,
    disabled = false,
    focusInput,
    setDummyOutputText,
    setField,
    selectedEnecolors,
    setDraftEnecolors,
}: Props) {
    const updateBlocks = useSetAtom(readWriteBlocksAtom);
    const [, setNewEnecolorBlockType] = useAtom(typeOfNewEnecolorBlockAtom);

    const studio = useAppSelector((state) => state.studioReducer.studio);

    const isLooked = useMemo(() => {
        if ([TEXT_V2, SYSTEM_PROMPT, SINGLE_TURN_PROMPT, MULTI_TURN_PROMPT, SINGLE_TURN_AI_PROMPT].includes(block.type))
            return [PLAN_TYPES.FREE].includes(studio?.plan);
        else return [PLAN_TYPES.FREE, PLAN_TYPES.PLUS].includes(studio?.plan);
    }, [studio]);

    const addSpecialText = () => {
        // setField(focusInput);
        const inputElement = inputRef.current;
        if (inputElement) {
            const specialText = '{name}';
            const { selectionStart, selectionEnd } = inputElement;
            const currentValue = inputElement.value;
            inputElement.value = `${currentValue.slice(0, selectionStart)}${specialText}${currentValue.slice(selectionEnd)}`;

            if (type === SYSTEM_PROMPT) {
                const _block = cloneDeep(block);
                // @ts-ignore
                _block.data.prompt = inputElement.value;
                updateBlocks(_block);
            }

            if (type === TEXT_V2) {
                const _block = cloneDeep(block) as BlockText;
                _block.data.message.japanese = inputElement.value;
                _block.data.message.english = inputElement.value;
                updateBlocks(_block);
            }
            if (type === UROID_DES) {
                const _block = cloneDeep(block) as BlockURoidDescription;
                _block.data.description = inputElement.value;
                updateBlocks(_block);
            }
            if (type === UROID_CHARPROMPT) {
                const _block = cloneDeep(block) as BlockUroidCharPrompt;
                _block.data.characterPrompt = inputElement.value;
                updateBlocks(_block);
            }
            if (PROMPT_TYPES.includes(type)) {
                if (!focusInput) return;
                const _block = cloneDeep(block) as BlockPrompt;
                _block.data[focusInput] = inputElement.value;
                updateBlocks(_block);
                setDummyOutputText?.((prev) => ({ ...prev, [focusInput]: inputElement.value }));
            }

            setTimeout(() => {
                inputElement.selectionStart = selectionStart + specialText.length;
                inputElement.selectionEnd = selectionEnd + specialText.length;
                inputElement.focus();
            });
        }
    };

    const addSpecialDate = () => {
        setField(focusInput);
        const inputElement = inputRef.current;
        if (inputElement) {
            const specialText = '{datetime}';
            const { selectionStart, selectionEnd } = inputElement;
            const currentValue = inputElement.value;
            inputElement.value = `${currentValue.slice(0, selectionStart)}${specialText}${currentValue.slice(selectionEnd)}`;

            if (type === SYSTEM_PROMPT) {
                const _block = cloneDeep(block);
                // @ts-ignore
                _block.data.prompt = inputElement.value;
                updateBlocks(_block);
            }

            setTimeout(() => {
                inputElement.selectionStart = selectionStart + specialText.length;
                inputElement.selectionEnd = selectionEnd + specialText.length;
                inputElement.focus();
            });
        }
    };

    const handleOpenDialogStructDetail = () => {
        if (isLooked) return;
        if (type === TEXT_V2) {
            const _block = cloneDeep(block) as BlockText;
            setDraftText(_block?.data?.message?.japanese);
        }
        if (type === UROID_DES) {
            const _block = cloneDeep(block) as BlockURoidDescription;
            setDraftText(_block?.data?.description);
        }
        if (type === UROID_CHARPROMPT) {
            const _block = cloneDeep(block) as BlockUroidCharPrompt;
            setDraftText(_block?.data?.characterPrompt);
        }
        if (PROMPT_TYPES.includes(type)) {
            const _block = cloneDeep(block) as BlockPrompt;
            setDraftText(_block.data[focusInput]);
        }
        if (block.type === INPUT_ENECOLOR_IMAGE) {
            setNewEnecolorBlockType(INPUT_ENECOLOR_IMAGE);
        }
        if (block.type === ENECOLOR_RANK_IMG_V2) {
            setNewEnecolorBlockType(ENECOLOR_RANK_IMG_V2);
        }
        if (block.type === INPUT_ENECOLOR_TEXT || block.type === ENECOLOR_RANK_TEXT_V2) {
            setDraftEnecolors?.(selectedEnecolors || []);
        }
        setOpenDialogStructDetail(true);
    };

    const getText = () => {
        let text = '変数';
        if (block.type === INPUT_ENECOLOR_IMAGE || block.type === ENECOLOR_RANK_IMG_V2) {
            text = 'エネカラー画像';
        }
        return text;
    };

    return (
        <div className={'flex gap-2'}>
            <Button
                disabled={disabled}
                onClick={handleOpenDialogStructDetail}
                size={'small'}
                startIcon={<AddIcon />}
                endIcon={isLooked && <LookIcon className="w-4 h-4" />}
                className={classNames('h-8 text-sx min-w-max', {
                    disable: isLooked,
                })}
                variant={'contained'}
            >
                {getText()}
            </Button>
            {block.type !== INPUT_ENECOLOR_IMAGE && block.type !== ENECOLOR_RANK_IMG_V2 && (
                <Button
                    disabled={disabled}
                    onClick={addSpecialText}
                    className={'h-8 text-sx min-w-max'}
                    size={'small'}
                    startIcon={<AddIcon />}
                    variant="contained"
                >
                    ユーザー名
                </Button>
            )}
            {block.type == SYSTEM_PROMPT && (
                <Button
                    disabled={disabled}
                    onClick={addSpecialDate}
                    className={'h-8 text-sx min-w-max'}
                    size={'small'}
                    startIcon={<AddIcon />}
                    variant="contained"
                >
                    日時
                </Button>
            )}
        </div>
    );
}

export default ButtonAddVariableAndUserName;
