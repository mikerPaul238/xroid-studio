import { changeMaxTextDelayHandler } from '@src/common/changeMaxTextDelayHandler';
import { isBlockNoVoice } from '@src/common/checkBlockNoVoice';
import { convertInputNumber } from '@src/common/convertNumber';
import { getListCharactersIsShowed } from '@src/common/getListCharactersIsShowed';
import { setIsActionCharacter } from '@src/common/setIsVoiceCharacter';
import DialogueEndSetting from '@src/components/Content/Partials/DialogueEndSetting';
import CardCustom from '@src/components/custom/CardCustom';
import CharacterSettingComponent from '@src/components/custom/chapter/CharacterSettingComponent';
import { DIALOGUE_END_SETTING, regexDecimal, regexNumberOnly } from '@src/configs/constants';
import { PLAN_TYPES } from '@src/constants/plan';
import useDefaultVoice from '@src/hooks/useDefaultVoice';
import useEnterprise from '@src/hooks/useEnterprise';
import { useAppSelector } from '@src/redux/store';
import { blocksAtom, readWriteBlocksAtom } from '@src/store/atom/blocks.atom';
import { oldBlocksAtom } from '@src/store/atom/oldBlocks.atom';
import { userAtomWithStorage } from '@src/store/atom/user.atom';
import { BlockChatGptAnswer, BlockPromptInput, CustomTheme, DataInputValues } from '@src/types/block';
import { CharacterBlock } from '@src/types/types';
import { useAtom, useAtomValue, useSetAtom } from 'jotai';
import { cloneDeep, isArray } from 'lodash';
import { useRouter } from 'next/router';
import React, { useEffect, useState } from 'react';

type props = {
    onDelete: () => void;
    onCopy: () => void;
    isShowAddButton?: boolean;
    handleGetIndex?: () => void;
    handleMultiCopy?: (type: string) => void;
    block?: BlockChatGptAnswer;
    index: number;
    title?: string;
    customTitleUI?: React.ReactNode;
};

function MultiTurnPromptAnswer({
    index,
    onCopy,
    onDelete,
    isShowAddButton,
    handleMultiCopy,
    handleGetIndex,
    block,
    title,
    customTitleUI,
}: props) {
    const [userInfo] = useAtom<any>(userAtomWithStorage);
    const studio = useAppSelector((state) => state.studioReducer.studio);
    const { enterpriseStore } = useEnterprise(userInfo?.id);
    const [blocks, setBlocks] = useAtom(blocksAtom);
    const [characters, setCharacters] = useState<CharacterBlock[]>([]);
    const selectedChar = characters?.find((c) => c.isVoice);
    const router = useRouter();
    const updateBlocks = useSetAtom(readWriteBlocksAtom);
    const createChapterId = router?.query?.createChapter;
    const oldBlocks = useAtomValue(oldBlocksAtom);
    const [maxText, setMaxText] = useState<string>('0');
    const [delay, setDelay] = useState<string>('1');
    const { defaultVoice } = useDefaultVoice(selectedChar?.id);

    const handleChangeContinueType = (type: number) => {
        const newBlocks = cloneDeep(blocks).map((b) =>
            b.id !== block.id
                ? b
                : {
                      ...b,
                      data: {
                          ...b.data,
                          continueType: +type,
                          endButtonLabel:
                              +type == DIALOGUE_END_SETTING.EXIT_BUTTON ? '言語生成AIとの対話を終了する' : '',
                          specialCharacterToEnd: '',
                          quantityAnswer: 0,
                          timeoutAnswer: '00:00',
                          customTheme: {
                              bgColor: '#c64a4a',
                              textColor: '#ffffff',
                          },
                          dataEndInput: {
                              dataInput: '',
                              parentId: '',
                              fieldPath: '',
                          },
                      },
                  }
        );

        setBlocks(newBlocks);
    };

    const handleChangeContinueChatOption = (field: string, value: string | number | CustomTheme | DataInputValues) => {
        const newBlocks = cloneDeep(blocks).map((b) =>
            b.id !== block.id
                ? b
                : {
                    ...b,
                    data: {
                        ...b.data,
                        [field]: value,
                    },
                }
        );
        setBlocks(newBlocks);
    };


    const handleChangeStorage = (dataInput: DataInputValues, parentId: string, fieldPath: string) => {
        const newBlocks = cloneDeep(blocks).map((b) =>
            b.id !== block.id
                ? b
                : {
                    ...b,
                    data: {
                        ...b.data,
                        dataInput: dataInput,
                        parentId: parentId,
                        fieldPath: fieldPath,
                    },
                }
        );
        setBlocks(newBlocks);
    };

    // set default continueType
    useEffect(() => {
        if (!block.data.continueType) {
            const continueType =
                ![PLAN_TYPES.ENTERPRISE].includes(studio?.plan) || !enterpriseStore?.disableEndButton ? 1 : 5;
            handleChangeContinueType(continueType);
        }
    }, [block.data.continueType]);

    useEffect(() => {
        setMaxText(convertInputNumber(block.data.maxText));
    }, [block?.data?.maxText]);

    useEffect(() => {
        setDelay(convertInputNumber(block.delayTime));
    }, [block?.delayTime]);

    useEffect(() => {
        setCharacters(block?.characters ?? []);
    }, [block]);

    const diff = blocks?.filter((block) => oldBlocks?.find((b) => b?.id === block?.id) === undefined);

    const handleChangeCharacter = (charId) => {
        const _blocks = cloneDeep(blocks);
        const _block = _blocks[index] as BlockChatGptAnswer;
        let _promptIndex = 0;
        let newCharacters: CharacterBlock[] = [];
        _block.characters.forEach((c) => {
            newCharacters.push({
                ...c,
                isVoice: c.id === charId,
            });
        });
        if (!_promptIndex) {
            setIsActionCharacter({ updateBlocks, block, charId });
            return;
        } else {
            const _prompt = _blocks[_promptIndex] as BlockPromptInput;
            _blocks[index] = _block;
            _block.characters = newCharacters;
            if (
                createChapterId === 'createChapter' ||
                (diff?.length && diff?.map((b) => b?.id)?.includes(_prompt?.id))
            ) {
                _prompt.data.characterPrompt1 = newCharacters.find((c) => c.isVoice)?.characterPrompt1;
                _prompt.data.characterPrompt2 = newCharacters.find((c) => c.isVoice)?.characterPrompt2;
            }
            setBlocks(_blocks);
        }
    };
    //TODO: isShowLog
    const isShowLog = () => {
        return blocks[index - 1]?.type === 'prompt';
    };

    const handleChangeDelay = (e) => {
        changeMaxTextDelayHandler(e, 'delayTime', '1', setDelay, block, updateBlocks, regexDecimal);
    };

    const handleChangeMaxText = (e) => {
        changeMaxTextDelayHandler(e, 'maxText', '0', setMaxText, block, updateBlocks, regexNumberOnly);
    };

    return (
        <CardCustom
            isClose={false}
            isCopy={false}
            isPrompt={true}
            isDelay={isBlockNoVoice(block, defaultVoice?.voiceName)}
            handleChangeDelay={handleChangeDelay}
            delayValue={delay}
            isShowLogCheckBox={isShowLog()}
            block={block}
            onCopy={onCopy}
            onDelete={onDelete}
            title={title}
            color={'#26A69A'}
            customTitleUI={customTitleUI}
            isShowAddButton={isShowAddButton}
            handleMultiCopy={handleMultiCopy}
            handleGetIndex={handleGetIndex}
            className={
                'border-2 border-solid border-[#26A69A] min-w-[400px] max-w-[400px] 2xl:min-w-[600px] 2xl:max-w-[600px]'
            }
        >
            <div
                className={`flex flex-1 ${
                    getListCharactersIsShowed(characters).length > 4 ? 'overflow-x-auto overflow-y-hidden' : ''
                }  min-h-12 gap-3`}
            >
                {isArray(characters) &&
                    characters?.map((c: CharacterBlock, index) => {
                        if (!c.isShow) return null;
                        return (
                            <div key={c.id + index} className={'cursor-pointer'}>
                                <CharacterSettingComponent
                                    src={c.avatar}
                                    isUroid={c?.id.includes('uRoidTemp_')}
                                    checked={c.isAction}
                                    onlyAvatar={true}
                                    isVolume={c.isVoice}
                                    width={50}
                                    height={50}
                                    onClickAvatar={() => handleChangeCharacter(c.id)}
                                    borderColor={c.isAction ? '#1976d2' : '#9B9B9B'}
                                    noSelectedCharacter={!c.isAction}
                                />
                            </div>
                        );
                    })}
            </div>
            <DialogueEndSetting
                block={block}
                onChangeContinueType={handleChangeContinueType}
                onChangeContinueChatOption={handleChangeContinueChatOption}
                handleChangeStorage={handleChangeStorage}
            />
        </CardCustom>
    );
}

export default MultiTurnPromptAnswer;
