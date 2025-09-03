import React, { useEffect, useMemo, useRef, useState } from 'react';
import CardCustom from '@src/components/custom/CardCustom';
import { useAtom, useAtomValue, useSetAtom } from 'jotai';
import { readWriteBlocksAtom } from '@src/store/atom/blocks.atom';
import { cloneDeep, includes, isArray, isEqual, uniqWith } from 'lodash';
import { useStructureDataAtom } from '@src/store/atom/structureData.atom';
import CharacterSettingComponent from '@src/components/custom/chapter/CharacterSettingComponent';
import { Character, CharacterBlock, DataStructureItem } from '@src/types/types';
import { BlockPrompt, BlockPromptInput, BlockText, DataInputValues } from '@src/types/block';
import { setIsActionCharacter } from '@src/common/setIsVoiceCharacter';
import {
    PROMPT_TYPES,
    MULTI_TURN_PROMPT,
    SINGLE_TURN_PROMPT,
    SINGLE_TURN_AI_PROMPT,
    regexDecimal,
    regexNumberOnly,
    SYSTEM_PROMPT,
    BLOCK_USE_PROMPT_TEMPLATE,
    BLOCK_USE_CHARACTER_TEMPLATE,
    BLOCK_USE_MAX_LENGTH,
    BLOCK_USE_VOICE,
} from '@src/configs/constants';
import ButtonAddVariableAndUserName from '@src/components/custom/chapter/contents/component/ButtonAddVariableAndUserName';
import { structuresInChapterAtom } from '@src/store/atom/structuresInChapter.atom';
import { openDialogStructAtom } from '@src/store/atom/openDialogStruct.atom';
import ModalSelectDataStruct from '@src/components/custom/chapter/contents/component/ModalSelectDataStruct';
import { focusInputPromptAtom } from '@src/store/atom/focusInputPrompt.atom';
import TextInputPromptV2 from '@src/components/custom/chapter/TextInputPromptV2';
import { getSelectedStructureItems } from '@src/common/getSelectedStructureItems';
import { handlePressBackSpace } from '@src/common/handlePressBackSpace';
import { handleChangeDraftText } from '@src/common/handleChangeDraftText';
import { getListVarIndex } from '@src/common/getListVarIndex';
import { handleUpdateBlockFields } from '@src/common/handleUpdateBlockFields';
import { isBlockNoVoice } from '@src/common/checkBlockNoVoice';
import useDefaultVoice from '@src/hooks/useDefaultVoice';
import { allUserEnecolorsAtom } from '@src/store/atom/allUserEnecolors.atom';
import ButtonAddQAToPrompt from '@src/components/Associate/Partials/ButtonAddQAToPrompt';
import AssociateAiComp from '@src/components/Associate/Partials/AssociateAiComp';
import { QaDocTemplate } from '@src/types/qaDocTemplate';
import { userAtomWithStorage } from '@src/store/atom/user.atom';
import { chapterErrorAtom } from '@src/store/atom/chapterError.atom';
import TextField from '@mui/material/TextField';
import { Button, InputAdornment } from '@mui/material';
import { convertInputNumber } from '@src/common/convertNumber';
import { changeMaxTextDelayHandler } from '@src/common/changeMaxTextDelayHandler';
import { getListCharactersIsShowed } from '@src/common/getListCharactersIsShowed';
import AddIcon from '@mui/icons-material/Add';
import PromptSelectModal from '@src/components/Prompts/Modals/PromptSelectModal';
import { Prompt, PromptValues } from '@src/types/prompt';
import PromptCopyEditModal from '@src/components/Prompts/Modals/PromptCopyEditModal';
import { PromptCategory } from '@src/types/promptCategory';
import PromptApi from '@src/common/commonApis/promptsApi';
import { toast } from 'react-toastify';
import { useCharacterPrompt } from './CharacterPromptModal';
import AssociateService from '@src/common/commonApis/asscociateAIApi';
import Dropdown from '@src/components/custom/Dropdown';
import { structureIdInnChapterAtom } from '@src/store/atom/structureIdsInChapter.atom';
import { getFieldPath, getStructParentId } from '@src/common/getStructParentId';
import classNames from 'classnames';
import { useDispatch } from 'react-redux';
import { setFocus } from '@src/redux/features/focusInputSlice';

type props = {
    onDelete: () => void;
    onCopy: () => void;
    onClickCharacter?: (char: CharacterBlock) => void;
    characters?: CharacterBlock[];
    block: BlockPrompt | BlockPromptInput;
    isEnecolorRankText?: boolean;
    isShowAddButton?: boolean;
    handleGetIndex?: () => void;
    handleMultiCopy?: (type: string) => void;
    isPrompt?: boolean;
    title?: string;
    isShowLogCheckBox?: boolean;
    chapterId?: string;
    customTitleUI?: React.ReactNode;
};
type IField = 'prompt' | '';
const MAX = 99999;

function PromptV2({
    onCopy,
    onDelete,
    block,
    isShowAddButton = false,
    handleGetIndex,
    handleMultiCopy,
    isPrompt = false,
    title,
    isShowLogCheckBox,
    chapterId,
    customTitleUI,
}: props) {
    const [listDataStructure] = useStructureDataAtom();
    const [characters, setCharacters] = useState<CharacterBlock[]>([]);
    const inputRefs = {
        characterPrompt1: useRef<HTMLInputElement | null>(null),
        adminPrompt1: useRef<HTMLInputElement | null>(null),
        userInput: useRef<HTMLInputElement | null>(null),
        adminPrompt2: useRef<HTMLInputElement | null>(null),
        characterPrompt2: useRef<HTMLInputElement | null>(null),
        prompt: useRef<HTMLInputElement | null>(null),
    };
    // const selectedChar = characters?.find((c) => c.isVoice)
    const [focusInput, setFocusInput] = useAtom(focusInputPromptAtom);
    const [blocks, updateBlocks] = useAtom(readWriteBlocksAtom);
    const [field, setField] = useState<IField>('');
    const [userInfo] = useAtom<any>(userAtomWithStorage);
    const [openDialogStructDetail, setOpenDialogStructDetail] = useState<boolean>(false);
    const previewInputRef = useRef(null);
    const [structuresInChapter, setStructInChapter] = useAtom(structuresInChapterAtom);
    const [draftText, setDraftText] = useState<string>('');
    const [chapterStructItems, setChapterStructItems] = useState<DataStructureItem[]>([]);
    const [draftChapterStructureItems, setDraftChapterStructureItems] = useState<DataStructureItem[]>([]);
    const setOpenDialogStruct = useSetAtom(openDialogStructAtom);
    const allUserEnecolors = useAtomValue(allUserEnecolorsAtom);
    const [selectedQaItem, setSelectedQaItem] = useState<QaDocTemplate>(null);
    const [openRemoveQa, setOpenRemoveQa] = useState<boolean>(false);
    const chapterError = useAtomValue(chapterErrorAtom);
    const [maxText, setMaxText] = useState<string>('0');
    const [delay, setDelay] = useState<string>('1');
    const [openPromptSelect, setOpenPromptSelect] = useState<boolean>(false);
    const [openPromptCopyAndSave, setOpenPromptCopyAndSave] = useState<boolean>(false);
    const [categoryCurrent, setCategoryCurrent] = useState<PromptCategory>(null);
    const [isAdvanced, setIsAdvanced] = useState(false);
    const [structureData] = useStructureDataAtom();
    const [ids] = useAtom(structureIdInnChapterAtom);
    const dispatch = useDispatch();

    const { open: openCharPromptModal } = useCharacterPrompt();

    const selectedGroupsStruct = useMemo(() => {
        const _block = cloneDeep(block) as BlockText;
        return _block?.data?.groupsStruct?.filter((x) => _block?.data?.[focusInput]?.includes(x?.userInput)) ?? [];
    }, [block.data.groupsStruct]);

    const selectedGroupsText = useMemo(() => {
        const _block = cloneDeep(block) as BlockText;
        return _block?.data?.groupsText?.filter((x) => _block?.data?.[focusInput]?.includes(x?.userInput)) ?? [];
    }, [block.data.groupsText]);

    useEffect(() => {
        setMaxText(convertInputNumber(block.data.maxText));
    }, [block?.data?.maxText]);

    useEffect(() => {
        setDelay(convertInputNumber(block.delayTime));
    }, [block?.delayTime]);

    useEffect(() => {
        setDraftText(block?.data?.[focusInput]);
    }, [block?.data?.[focusInput]]);

    useEffect(() => {
        setFocusInput('characterPrompt1');
    }, []);

    const selectedChar = useMemo(() => {
        return characters?.find((c) => c.isVoice);
    }, [characters]);

    useEffect(() => {
        if (block?.data?.qaId) {
            getDocumentById(block?.data?.qaId);
        }
    }, [block?.data?.qaId]);

    const getDocumentById = async (id: string) => {
        await AssociateService.getById(id).then(({ data }) => {
            setSelectedQaItem(data);
        });
    };

    useEffect(() => {
        if (!block || [SINGLE_TURN_AI_PROMPT, SINGLE_TURN_PROMPT, MULTI_TURN_PROMPT].includes(block?.type)) {
            return;
        }

        switch (field) {
            case 'prompt':
                block.data.prompt = inputRefs.prompt.current?.value ?? '';
                break;
            default:
                block.data.prompt = block.data.prompt || '';
                break;
        }
        updateBlocks(block);
    }, [
        selectedChar?.characterPrompt1,
        selectedChar?.characterPrompt2,
        block?.characters?.length,
        'createdAt' in block,
        field,
    ]);

    const handleChangeCharacter = (charId: string) => {
        setIsActionCharacter({ updateBlocks, block, charId });
    };

    useEffect(() => {
        dispatch(setFocus(focusInput));
    }, [focusInput]);

    const handleChangeState = (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>, type: IField) => {
        setField(type);
        if (!block?.characters || !type) return;
        handleChangeDraftText({ block, event, setDraftText, draftText, updateBlockField });
        handleSelectStructItem(block, event);
    };

    const updateBlockField = (_block: any, inputValue: string) => {
        if (!block?.characters || !focusInput) return;
        _block.data[focusInput] = inputValue;
        const selectedGroupsStruct = block?.data?.groupsStruct?.filter((x) =>
            _block?.data?.[focusInput]?.includes(x?.userInput)
        );
        _block.data.groupsStruct = cloneDeep(selectedGroupsStruct);
        updateBlocks(_block);
    };

    const handleFocus = (inputName: string) => {
        setFocusInput(inputName);
    };

    const getListTotalVar = (block: BlockPrompt | BlockPromptInput) => {
        const listVarIndex1 = getListVarIndex(block.data.characterPrompt1);
        const listVarIndex2 = getListVarIndex(block.data.characterPrompt2);
        const listVarIndex3 = getListVarIndex(block.data.adminPrompt1);
        const listVarIndex4 = getListVarIndex(block.data.adminPrompt2);
        const listVarIndex5 = getListVarIndex(block.data.userInput);
        const listTotalVarIndex = listVarIndex1.concat(listVarIndex2, listVarIndex3, listVarIndex4, listVarIndex5);
        return uniqWith(listTotalVarIndex, isEqual).map((x) => x.value);
    };

    const handleSubmitStructItems = () => {
        const _block = cloneDeep(block);
        handleUpdateBlockFields({
            text: draftText,
            field: focusInput,
            enecolors: allUserEnecolors,
            listDataStructure,
            selectedStructureItems: uniqWith(draftChapterStructureItems, isEqual),
            updateBlocks,
            block: _block,
            getListTotalVar,
        });
        setChapterStructItems(uniqWith(draftChapterStructureItems, isEqual));
        setOpenDialogStructDetail(false);
    };

    const handleClose = () => {
        setOpenDialogStructDetail(false);
        setDraftChapterStructureItems(chapterStructItems);
        setDraftText(block?.data?.[focusInput]);
    };

    const handleSelectStructItem = (_block: BlockPrompt, event: any) => {
        const inputValue = event.target.value;
        const _selectedStructureItems = getSelectedStructureItems({
            inputValue,
            structuresInChapter,
        });
        setChapterStructItems(_selectedStructureItems);
        const listVarIndex = getListVarIndex(inputValue);
        const listVar = listVarIndex.map((x) => x.value);
        handleUpdateBlockFields({
            selectedStructureItems: _selectedStructureItems,
            listDataStructure,
            enecolors: allUserEnecolors,
            updateBlocks,
            block: _block,
            listVar,
        });
    };
    const updateBlockFieldOnBackSpace = (
        _block: BlockPrompt,
        x: {
            startIndex: number;
            endIndex: number;
            value: string;
        },
        _selectedStructureItems: DataStructureItem[]
    ) => {
        const text = _block.data[focusInput].slice(0, x.startIndex) + _block.data[focusInput].slice(x.endIndex + 1);
        handleUpdateBlockFields({
            text,
            field: focusInput,
            enecolors: allUserEnecolors,
            listDataStructure,
            selectedStructureItems: uniqWith(_selectedStructureItems, isEqual),
            updateBlocks,
            block: _block,
            getListTotalVar,
        });
    };

    const onPressBackSpace = (event: any) => {
        const _block = cloneDeep(block);
        handlePressBackSpace({
            event,
            _block,
            structuresInChapter,
            draftText,
            setDraftText,
            draftChapterStructureItems,
            setDraftChapterStructureItems,
            updateBlockFieldOnBackSpace,
        });
    };
    const { defaultVoice } = useDefaultVoice(selectedChar?.id);
    const handleChangeDelay = (e) => {
        changeMaxTextDelayHandler(e, 'delayTime', '1', setDelay, block, updateBlocks, regexDecimal);
    };
    const handleRemoveQaData = () => {
        block.data.qaId = '';
        updateBlocks(block);
        setSelectedQaItem(null);
        setOpenRemoveQa(false);
    };

    const handleChangeMaxText = (e) => {
        const newValue = cloneDeep(e);
        if (!e.target.value) {
            newValue.target.value = '0';
        }
        changeMaxTextDelayHandler(newValue, 'maxText', '0', setMaxText, block, updateBlocks, regexNumberOnly);
    };

    const addSpecialText = async (type: string) => {
        if (!focusInput) return;
        // @ts-ignore
        setField(focusInput);

        const inputElement = inputRefs[focusInput].current;
        if (inputElement) {
            const { selectionStart, selectionEnd } = inputElement;
            const currentValue = inputElement.value;

            if (type === 'uroidName') {
                inputElement.value = `${currentValue.slice(0, selectionStart)}{{Uroidname}}${currentValue.slice(selectionEnd)}`;
            }
            block.data[focusInput] = inputElement.value;
            updateBlocks(block);
            inputElement.focus();
        }
    };

    const handlePromptSelected = (value: Prompt) => {
        setOpenPromptSelect(false);

        if (block?.data) {
            const { adminPrompt1 = '', adminPrompt2 = '', userInput = '' } = value;
            switch (block?.type) {
                case SINGLE_TURN_AI_PROMPT:
                    block.data.adminPrompt1 = adminPrompt1;
                    break;
                case SYSTEM_PROMPT:
                    block.data.prompt = adminPrompt1;
                    break;
                default:
                    block.data.adminPrompt1 = adminPrompt1;
                    block.data.adminPrompt2 = adminPrompt2;
                    block.data.userInput = userInput;
            }
        }
    };

    const handleUpdatePrompt = async (values: PromptValues) => {
        try {
            const newCategoryValues = {
                ...values,
                promptCategoryId: categoryCurrent?.id,
            };
            const { data } = await PromptApi.create(newCategoryValues);
            handlePromptSelected(data?.data);
            toast.success(data?.message, { autoClose: 3000 });
        } catch (e) {
            toast.error(e, { autoClose: 3000 });
            console.error(e);
        } finally {
            setOpenPromptCopyAndSave(false);
        }
    };

    const isShowedCharacter = useMemo(() => {
        if (!BLOCK_USE_VOICE.includes(block?.type)) {
            return null;
        }

        return characters?.find((c) => c?.isShow && c?.isAction);
    }, [characters]);

    useEffect(() => {
        if (block.data.dataInput) {
            setIsAdvanced(true);
        }
    }, [block]);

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

    const structure = useMemo(() => {
        return (
            structureData
                ?.map((struct) => {
                    if (includes(ids, struct.id)) return struct;
                })
                .filter((item) => item !== undefined) || []
        );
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
    };

    const isErrorSTA = useMemo(() => {
        return chapterError.singleTurnAi && [SINGLE_TURN_AI_PROMPT].includes(block.type) && block?.data?.adminPrompt1 === ""
    }, [block, chapterError.singleTurnAi])

    return (
        <CardCustom
            isCopy={true}
            isDelay={isBlockNoVoice(block, defaultVoice?.voiceName)}
            handleChangeDelay={handleChangeDelay}
            delayValue={delay}
            isPrompt={isPrompt}
            isShowLogCheckBox={isShowLogCheckBox}
            onCopy={onCopy}
            block={block}
            isShowAddButton={isShowAddButton}
            handleMultiCopy={handleMultiCopy}
            handleGetIndex={handleGetIndex}
            onDelete={onDelete}
            title={title}
            customTitleUI={customTitleUI}
            color={'#00897B'}
            className={`border-2 py-4 border-solid border-[#00897B] min-w-[400px] max-w-[400px] 2xl:min-w-[600px] 2xl:max-w-[600px] w-full`}
        >
            <div className={`w-6 h-6 bg-[#64DD17] absolute right-0 top-0`}></div>
            <div className={`w-6 h-6 bg-[#00897B] absolute right-0 top-0`}></div>
            <div className={'flex flex-col gap-2 items-start max-w-full'}>
                <div
                    className={`flex flex-1 pl-3 ${
                        getListCharactersIsShowed(characters).length > 4 ? 'overflow-x-auto overflow-y-hidden' : ''
                    } gap-3`}
                >
                    {isArray(characters) &&
                        !PROMPT_TYPES.includes(block?.type) &&
                        characters?.map((c: Character, index) => {
                            if (!c.isShow) return null;
                            return (
                                <div key={c.id + index} className={'cursor-pointer'}>
                                    <CharacterSettingComponent
                                        src={c.avatar}
                                        checked={c?.id === isShowedCharacter?.id}
                                        isVolume={c.isVoice}
                                        width={50}
                                        height={50}
                                        isUroid={c?.id.includes('uRoidTemp_')}
                                        onlyAvatar={true}
                                        onClickAvatar={() => handleChangeCharacter(c.id)}
                                        borderColor={c?.id === isShowedCharacter?.id ? '#1976d2' : '#9B9B9B'}
                                        noSelectedCharacter={c?.id !== isShowedCharacter?.id}
                                    />
                                </div>
                            );
                        })}
                </div>
                <div className="flex flex-wrap w-full gap-x-3 gap-y-2">
                    <div className={'flex flex-wrap gap-2'}>
                        <ButtonAddVariableAndUserName
                            inputRef={inputRefs[focusInput]}
                            block={block}
                            structuresInChapter={structuresInChapter}
                            setChapterStructItems={setChapterStructItems}
                            setDraftText={setDraftText}
                            setOpenDialogStructDetail={setOpenDialogStructDetail}
                            type={block.type}
                            selectedGroupsText={selectedGroupsText}
                            selectedGroupsStruct={selectedGroupsStruct}
                            focusInput={focusInput}
                            setFocusInput={setFocusInput}
                            setField={setField}
                        />
                        <ButtonAddQAToPrompt
                            selectedQaItem={selectedQaItem}
                            setSelectedQaItem={setSelectedQaItem}
                            block={block}
                        />
                        {characters?.find((char) => char.isVoice === true && char.id.includes('uRoid')) && (
                            <Button
                                onClick={() => addSpecialText('uroidName')}
                                className={'h-8 text-sx min-w-max'}
                                size={'small'}
                                startIcon={<AddIcon />}
                                variant={'contained'}
                            >
                                +Uroid名
                            </Button>
                        )}
                    </div>
                    {BLOCK_USE_PROMPT_TEMPLATE.includes(block.type) && (
                        <Button
                            variant="contained"
                            size={'small'}
                            onClick={() => setOpenPromptSelect(true)}
                            startIcon={<AddIcon />}
                            className={'h-8 w-[115px]'}
                        >
                            プロンプト
                        </Button>
                    )}

                    {BLOCK_USE_CHARACTER_TEMPLATE.includes(block?.type) && (
                        <Button
                            startIcon={<AddIcon />}
                            className="h-8 text-sx min-w-max"
                            size="small"
                            onClick={() => openCharPromptModal(block.id)}
                            variant="contained"
                        >
                            キャラプロンプト
                        </Button>
                    )}
                </div>
                {block?.data?.qaId ? (
                    <AssociateAiComp
                        item={selectedQaItem}
                        openRemoveQa={openRemoveQa}
                        setOpenRemoveQa={setOpenRemoveQa}
                        showEditButton={false}
                        isShowRemoveBtn={true}
                        handleRemove={() => handleRemoveQaData()}
                        width={'w-full'}
                        className={'border border-gray-200 rounded-md border-solid'}
                    />
                ) : null}
            </div>

            <div className="py-2">
                {[MULTI_TURN_PROMPT, SINGLE_TURN_PROMPT, SINGLE_TURN_AI_PROMPT].includes(block?.type) && (
                    <div className="flex flex-col">
                        <TextInputPromptV2
                            placeholder={`${
                                [SINGLE_TURN_AI_PROMPT].includes(block?.type)
                                    ? 'プロンプト（表側に表示されない）'
                                    : 'プロンプトの先頭（表側に表示されない）'
                            }`}
                            inputRef={inputRefs.adminPrompt1}
                            field={'adminPrompt1'}
                            state={block?.data?.adminPrompt1}
                            handleChangeState={handleChangeState}
                            block={block}
                            handleFocus={handleFocus}
                            className={`!bg-[#B2DFDB] ${isErrorSTA ? 'border-red-500 border-2' : ''}`}
                            onPressBackSpace={onPressBackSpace}
                            error={
                                chapterError.chatGPT &&
                                !block?.data?.adminPrompt1 &&
                                !block.data.adminPrompt2 &&
                                !block?.data?.userInput
                            }
                        />
                        {isErrorSTA && (
                            <span className="text-red-500 mt-[4px] text-[12px]">{chapterError.singleTurnAi}</span>
                        )}
                    </div>
                )}

                {[SYSTEM_PROMPT].includes(block?.type) && (
                    <TextInputPromptV2
                        placeholder={'システムプロンプト（表側に表示されない）'}
                        inputRef={inputRefs.prompt}
                        field={'prompt'}
                        state={block?.data?.prompt}
                        handleChangeState={handleChangeState}
                        block={block}
                        handleFocus={handleFocus}
                        className="!bg-[#b2dfdb]"
                        onPressBackSpace={onPressBackSpace}
                        error={
                            chapterError.chatGPT &&
                            !block?.data?.adminPrompt1 &&
                            !block.data.adminPrompt2 &&
                            !block?.data?.userInput
                        }
                    />
                )}

                <div className="flex flex-row gap-1">
                    <div className="flex-1">
                        {[MULTI_TURN_PROMPT, SINGLE_TURN_PROMPT].includes(block?.type) && (
                            <TextInputPromptV2
                                placeholder="プレースホルダー"
                                inputRef={inputRefs.userInput}
                                field={'userInput'}
                                state={block?.data?.userInput}
                                handleChangeState={handleChangeState}
                                block={block}
                                handleFocus={handleFocus}
                                onPressBackSpace={onPressBackSpace}
                                error={
                                    chapterError.chatGPT &&
                                    !block?.data?.adminPrompt1 &&
                                    !block.data.adminPrompt2 &&
                                    !block?.data?.userInput
                                }
                            />
                        )}
                    </div>

                    {BLOCK_USE_MAX_LENGTH.includes(block?.type) && (
                        <TextField
                            id="outlined-basic"
                            variant="outlined"
                            InputProps={{
                                inputProps: {
                                    min: 0,
                                    max: MAX,
                                    pattern: '[0-9]*',
                                },
                                endAdornment: (
                                    <InputAdornment position="end" className="text-sm">
                                        文字以内
                                    </InputAdornment>
                                ),
                            }}
                            value={maxText == '0' ? '' : maxText}
                            onChange={handleChangeMaxText}
                            size={'small'}
                            className={'w-40'}
                        />
                    )}
                </div>

                {[MULTI_TURN_PROMPT, SINGLE_TURN_PROMPT].includes(block?.type) && (
                    <TextInputPromptV2
                        placeholder={'プロンプトの末尾（表側に表示されない）'}
                        inputRef={inputRefs.adminPrompt2}
                        field={'adminPrompt2'}
                        state={block?.data?.adminPrompt2}
                        handleChangeState={handleChangeState}
                        block={block}
                        handleFocus={handleFocus}
                        onPressBackSpace={onPressBackSpace}
                        className="!bg-[#b2dfdb]"
                        error={
                            chapterError.chatGPT &&
                            !block?.data?.adminPrompt1 &&
                            !block.data.adminPrompt2 &&
                            !block?.data?.userInput
                        }
                    />
                )}
            </div>

            <ModalSelectDataStruct
                isPrompt={true}
                openDialogStructDetail={openDialogStructDetail}
                setOpenDialogStructDetail={setOpenDialogStructDetail}
                handleSubmitStructItems={handleSubmitStructItems}
                handleClose={handleClose}
                draftText={draftText}
                setDraftText={setDraftText}
                draftChapterStructureItems={draftChapterStructureItems}
                setDraftChapterStructureItems={setDraftChapterStructureItems}
                structuresInChapter={structuresInChapter}
                block={block}
                setStructInChapter={setStructInChapter}
                setOpenDialogStruct={setOpenDialogStruct}
                previewInputRef={previewInputRef}
            />

            {openPromptSelect && (
                <PromptSelectModal
                    open={openPromptSelect}
                    onClose={() => setOpenPromptSelect(false)}
                    onSelect={handlePromptSelected}
                />
            )}

            {openPromptCopyAndSave && (
                <PromptCopyEditModal
                    block={block}
                    open={openPromptCopyAndSave}
                    onClose={() => setOpenPromptCopyAndSave(false)}
                    onChange={setCategoryCurrent}
                    action="copyAndSave"
                    onChangeCopyAndSave={handleUpdatePrompt}
                />
            )}

            <div className="flex items-center justify-end">
                {BLOCK_USE_PROMPT_TEMPLATE.includes(block.type) && (
                    <div className="flex justify-end">
                        <Button
                            variant="contained"
                            size={'small'}
                            className={'w-[120px]'}
                            onClick={() => setOpenPromptCopyAndSave(true)}
                        >
                            プロンプト保存
                        </Button>
                    </div>
                )}
                {[MULTI_TURN_PROMPT, SINGLE_TURN_PROMPT].includes(block?.type) && (
                    <div className="flex flex-1 items-center justify-end h-8 gap-x-2">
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
                )}
            </div>

            {isAdvanced && (
                <div className={'flex gap-3 items-center mt-[12px]'}>
                    <Dropdown
                        isInPutLabel={true}
                        label="データの保存"
                        dataSelect={dataSelect}
                        value={block?.data?.dataInput}
                        onChange={(event) => handleOnChange('dataInput', event.target.value)}
                        minWidth={130}
                        className={'flex-1'}
                    />
                </div>
            )}

            <div className={`w-6 h-6 bg-[#00897B] absolute right-0 bottom-0`}></div>
        </CardCustom>
    );
}

export default React.memo(PromptV2);
