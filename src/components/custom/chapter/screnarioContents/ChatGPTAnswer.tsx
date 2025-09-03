import React, { useEffect, useMemo, useState } from 'react';
import CardCustom from '@src/components/custom/CardCustom';
import { blocksAtom, readWriteBlocksAtom } from '@src/store/atom/blocks.atom';
import { useAtom, useAtomValue, useSetAtom } from 'jotai';
import { cloneDeep, includes, isArray } from 'lodash';
import { CharacterBlock } from '@src/types/types';
import CharacterSettingComponent from '@src/components/custom/chapter/CharacterSettingComponent';
import { BlockChatGptAnswer, BlockPromptInput, DataInputValues } from '@src/types/block';
import { useRouter } from 'next/router';
import { oldBlocksAtom } from '@src/store/atom/oldBlocks.atom';
import { setIsActionCharacter, setIsVoiceCharacter } from '@src/common/setIsVoiceCharacter';
import { isBlockNoVoice } from '@src/common/checkBlockNoVoice';
import useDefaultVoice from '@src/hooks/useDefaultVoice';
import TextField from '@mui/material/TextField';
import { InputAdornment, Radio } from '@mui/material';
import { BLOCK_USE_VOICE, MULTI_TURN_ANSWER, regexDecimal, regexNumberOnly } from '@src/configs/constants';
import { convertInputNumber } from '@src/common/convertNumber';
import { changeMaxTextDelayHandler } from '@src/common/changeMaxTextDelayHandler';
import { getListCharactersIsShowed } from '@src/common/getListCharactersIsShowed';
import { connectStorageEmulator } from 'firebase/storage';
import Dropdown from '@src/components/custom/Dropdown';
import { useStructureDataAtom } from '@src/store/atom/structureData.atom';
import { structureIdInnChapterAtom } from '@src/store/atom/structureIdsInChapter.atom';
import { getFieldPath, getStructParentId } from '@src/common/getStructParentId';
import classNames from 'classnames';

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
const MAX = 99999;

interface ContinueChatOption {
    type: number;
    specialCharacter?: string;
    quantity?: number;
    minutes?: number;
    seconds?: number;
}

function ChatGPTAnswer({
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
    const [blocks, setBlocks] = useAtom(blocksAtom);
    const [characters, setCharacters] = useState<CharacterBlock[]>([]);
    const [oldCharacterId, setOldCharacterId] = useState<string>('');
    const [oldMotionId, setOldMotionId] = useState<string>('');
    const selectedChar = characters?.find((c) => c.isVoice);
    const router = useRouter();
    const updateBlocks = useSetAtom(readWriteBlocksAtom);
    const createChapterId = router?.query?.createChapter;
    const oldBlocks = useAtomValue(oldBlocksAtom);
    const [delay, setDelay] = useState<string>('1');
    // const {motions} = useGetDefaultVoice(selectedChar?.id)
    const { defaultVoice } = useDefaultVoice(selectedChar?.id);
    const [structureData] = useStructureDataAtom();
    const [ids] = useAtom(structureIdInnChapterAtom);
    const [isAdvanced, setIsAdvanced] = useState(false)

    const handleChangeContinueType = (type: number) => {
        const newBlocks = cloneDeep(blocks).map((b) =>
            b.id !== block.id
                ? b
                : {
                    ...b,
                    data: {
                        ...b.data,
                        continueType: +type,
                    },
                }
        );

        setBlocks(newBlocks);
    };

    const handleChangeContinueChatOption = (field: string, value: string | number) => {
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

    // set default continueType
    useEffect(() => {
        if (!block.data.continueType) {
            handleChangeContinueType(1);
        }
    }, [block.data.continueType]);

    useEffect(() => {
        setDelay(convertInputNumber(block.delayTime));
    }, [block?.delayTime]);

    useEffect(() => {
        setOldCharacterId(block?.characters?.find((c) => c.isVoice)?.id);
        setOldMotionId(block?.motionId);
    }, []);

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


    const isShowedCharacter = useMemo(() => {
        if (!BLOCK_USE_VOICE.includes(block?.type)) {
            return null;
        }

        return characters?.find((c) => c?.isShow && c?.isAction);
    }, [characters]);

    const structure = useMemo(() => {
        return (
            structureData
                ?.map((struct) => {
                    if (includes(ids, struct.id)) return struct;
                })
                .filter((item) => item !== undefined) || []
        );
    }, [structureData, ids]);


    const dataSelect = useMemo(() => {
        let result: { value: string; label: string }[] = [];
        if (structureData?.length && ids?.length) {
            const selectedStruct = structureData.filter((i) => includes(ids, i.id));
            selectedStruct.forEach((struct) => {
                struct.items.forEach((item) => {
                    if (!item.fieldPath) return;
                    result.push({
                        value: item.id,
                        label: `${struct.name} : ${item.fieldPath}`,
                    });
                });
            });
        }
        return result;
    }, [structureData, ids]);

    const handleOnChange = (field: string, value: DataInputValues) => {
        const _block = cloneDeep(block);
        _block.data[field] = value;
        if (field == 'dataInput') {
            _block.data.parentId = getStructParentId(structure, value.toString());
            _block.data.fieldPath = getFieldPath(structure, value.toString());
        }
        updateBlocks(_block);
    };

    const handleAdvanced = () => {
        setIsAdvanced(!isAdvanced);
    }

    useEffect(() => {
        if (block.data.dataInput) {
            setIsAdvanced(true)
        }
    }, [block])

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
            color={'#26a69a'}
            customTitleUI={customTitleUI}
            isShowAddButton={isShowAddButton}
            handleMultiCopy={handleMultiCopy}
            handleGetIndex={handleGetIndex}
            className={
                'border-2 border-solid border-[#26a69a] min-w-[400px] max-w-[400px] 2xl:min-w-[600px] 2xl:max-w-[600px]'
            }
        >
            <div className='flex items-center justify-end h-8 gap-x-2 mb-[24px]'>
                <button
                    onClick={handleAdvanced}
                    // disabled={isLooked}
                    className={classNames(
                        'bg-transparent border-[1px] border-gray-500 text-gray-500 w-[84px] flex justify-center items-center rounded cursor-pointer h-full transition-all',
                        {
                            '!bg-[#74aa9c] !border-none !text-white !font-bold': isAdvanced,
                            disable: false,
                        }
                    )}
                >
                    Advanced
                </button>
            </div>
            {isAdvanced && <div className={'flex gap-3 items-center'}>
                <Dropdown
                    isInPutLabel={true}
                    label='データの保存'
                    dataSelect={dataSelect}
                    value={block?.data?.dataInput}
                    onChange={(event) => handleOnChange('dataInput', event.target.value)}
                    minWidth={130}
                    className={'flex-1'}
                />
            </div>}
            <div
                className={`flex flex-1 pl-3 ${getListCharactersIsShowed(characters).length > 4 ? 'overflow-x-auto overflow-y-hidden' : ''}  min-h-12 gap-3 pt-2`}
            >
                {isArray(characters) &&
                    characters?.map((c: CharacterBlock, index) => {
                        if (!c.isShow) return null;
                        return (
                            <div key={c.id + index} className={'cursor-pointer'}>
                                <CharacterSettingComponent
                                    src={c.avatar}
                                    isUroid={c?.id.includes('uRoidTemp_')}
                                    checked={c?.id === isShowedCharacter?.id}
                                    onlyAvatar={true}
                                    isVolume={c.isVoice}
                                    width={50}
                                    height={50}
                                    onClickAvatar={() => handleChangeCharacter(c.id)}
                                    borderColor={c?.id === isShowedCharacter?.id ? '#1976d2' : '#9B9B9B'}
                                    noSelectedCharacter={c?.id !== isShowedCharacter?.id}
                                />
                            </div>
                        );
                    })}
            </div>
            {block.type === MULTI_TURN_ANSWER && (
                <div className="flex flex-col mt-5 gap-y-3">
                    <span className="block mx-auto">対話を終了設定</span>

                    <div className="grid grid-cols-10 text-sm gap-y-2 gap-x-4">
                        <>
                            <div className="flex items-center col-span-3">
                                <Radio
                                    checked={block.data.continueType === 1}
                                    onClick={() => handleChangeContinueType(1)}
                                    id="endChatBtn"
                                    name="endChatBtn"
                                />
                                <label htmlFor="endChatBtn" className="text-sm whitespace-nowrap">
                                    終了ボタン
                                </label>
                            </div>
                            <label
                                htmlFor="endChatBtn"
                                className=" cursor-pointer col-span-7 border-[1px] border-[#393939] bg-[#c64a4a] text-white flex items-center justify-center px-5 rounded-full"
                            >
                                言語生成AIとの対話を終了する
                            </label>
                        </>
                        <>
                            <div className="flex items-center col-span-3">
                                <Radio
                                    onClick={() => handleChangeContinueType(2)}
                                    checked={block.data.continueType === 2}
                                    name="endChatSpecialChar"
                                    id="endChatSpecialChar"
                                />
                                <label htmlFor="endChatSpecialChar" className="text-sm whitespace-nowrap">
                                    終了Input
                                </label>
                            </div>
                            <div className="col-span-7">
                                <input
                                    disabled={block.data.continueType !== 2}
                                    type="text"
                                    value={block.data.specialCharacterToEnd ?? ''}
                                    onChange={(e) =>
                                        handleChangeContinueChatOption('specialCharacterToEnd', e.target.value)
                                    }
                                    className="bg-transparent disabled:opacity-60 disabled:cursor-not-allowed text-black outline-none border-[1px] border-[#393939] w-full py-2 px-2 rounded-md"
                                    placeholder="User Input ユーザー入力アシスト（プレースホルダー）"
                                />
                            </div>
                        </>
                        <>
                            <div className="flex items-center col-span-3">
                                <Radio
                                    onClick={() => handleChangeContinueType(3)}
                                    checked={block.data.continueType === 3}
                                    name="endChatQuantity"
                                    id="endChatQuantity"
                                />
                                <label htmlFor="endChatQuantity" className="text-sm">
                                    終了回数
                                </label>
                            </div>
                            <div className="flex items-center col-span-7 gap-x-2">
                                <input
                                    disabled={block.data.continueType !== 3}
                                    type="text"
                                    value={block.data.quantityAnswer}
                                    onChange={(e) =>
                                        handleChangeContinueChatOption(
                                            'quantityAnswer',
                                            +e.target.value.replace(/\D/g, '')
                                        )
                                    }
                                    className="rounded-md border-[1px] border-[#393939] outline-none px-2 py-1 bg-transparent disabled:opacity-60 disabled:cursor-not-allowed text-black w-20"
                                />
                                <span>回の対話で終了</span>
                            </div>
                        </>
                        <>
                            <div className="flex items-center col-span-3">
                                <Radio
                                    onClick={() => handleChangeContinueType(4)}
                                    checked={block.data.continueType === 4}
                                    name="endChatTimeout"
                                    id="endChatTimeout"
                                />
                                <label htmlFor="endChatTimeout" className="text-sm">
                                    終了時間
                                </label>
                            </div>
                            <div className="flex items-center col-span-7 gap-x-2">
                                <input
                                    disabled={block.data.continueType !== 4}
                                    type="text"
                                    value={block.data?.timeoutAnswer ? block.data?.timeoutAnswer?.slice(0, 2) : '00'}
                                    onChange={(e) => {
                                        const min = `0${+e.target.value.replace(/\D/g, '')}`.slice(-2);
                                        //@ts-ignore
                                        const seconds = block.data?.timeoutAnswer
                                            ? block.data?.timeoutAnswer?.slice(-2)
                                            : '00';
                                        const timeout = `${min}:${seconds}`;

                                        handleChangeContinueChatOption('timeoutAnswer', timeout);
                                    }}
                                    className="rounded-md border-[1px] border-[#393939] outline-none px-2 py-1 bg-transparent disabled:opacity-60 disabled:cursor-not-allowed text-black w-20"
                                />
                                <span>分</span>
                                <input
                                    disabled={block.data.continueType !== 4}
                                    type="text"
                                    value={block.data?.timeoutAnswer ? block.data?.timeoutAnswer?.slice(-2) : '00'}
                                    onChange={(e) => {
                                        const seconds = `0${+e.target.value.replace(/\D/g, '')}`.slice(-2);
                                        //@ts-ignore
                                        const min = block.data?.timeoutAnswer
                                            ? block.data?.timeoutAnswer?.slice(0, 2)
                                            : '00';
                                        if (+seconds > 59) return;
                                        const timeout = `${min}:${seconds}`;
                                        handleChangeContinueChatOption('timeoutAnswer', timeout);
                                    }}
                                    className="rounded-md border-[1px] border-[#393939] outline-none px-2 py-1 bg-transparent disabled:opacity-60 disabled:cursor-not-allowed text-black w-20"
                                />
                                <span>秒後に終了</span>
                            </div>
                        </>
                    </div>
                </div>
            )}
        </CardCustom>
    );
}

export default ChatGPTAnswer;
