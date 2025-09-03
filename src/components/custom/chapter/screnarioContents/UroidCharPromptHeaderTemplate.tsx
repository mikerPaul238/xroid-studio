import React, { useEffect, useMemo, useRef, useState } from 'react';
import CardCustom from '@src/components/custom/CardCustom';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import { BlockUroidCharPrompt } from '@src/types/block';
import { CssTextField } from '@src/components/custom/CssTextField';
import { cloneDeep } from 'lodash';
import { useAtom, useAtomValue, useSetAtom } from 'jotai';
import { structuresInChapterAtom } from '@src/store/atom/structuresInChapter.atom';
import { Chapter, DataStructureItem } from '@src/types/types';
import { readWriteBlocksAtom } from '@src/store/atom/blocks.atom';
import { openDialogStructAtom } from '@src/store/atom/openDialogStruct.atom';
import { UROID_CHARPROMPT } from '@src/configs/constants';
import ButtonAddVariableAndUserName from '@src/components/custom/chapter/contents/component/ButtonAddVariableAndUserName';
import ModalSelectDataStruct from '@src/components/custom/chapter/contents/component/ModalSelectDataStruct';
import { useStructureDataAtom } from '@src/store/atom/structureData.atom';
import { getSelectedStructureItems } from '@src/common/getSelectedStructureItems';
import { handleChangeDraftText } from '@src/common/handleChangeDraftText';
import { handlePressBackSpace } from '@src/common/handlePressBackSpace';
import { textInputRefAtom } from '@src/store/atom/textInputRef.atom';
import { blockIdAtom } from '@src/store/atom/blockId.atom';
import { getListVarIndex } from '@src/common/getListVarIndex';
import { handleUpdateBlockFields } from '@src/common/handleUpdateBlockFields';
import { allUserEnecolorsAtom } from '@src/store/atom/allUserEnecolors.atom';

type props = {
    title: string;
    onDelete: () => void;
    onCopy: () => void;
    block: BlockUroidCharPrompt;
    isShowAddButton?: boolean;
    handleGetIndex?: () => void;
    handleMultiCopy?: (type: string) => void;
    handleChangeField: (e) => void;
    handleCheckField: (e) => void;
    condition?: boolean;
    chapter: Chapter;
};

function UroidCharPromptHeaderTemplate({
    onCopy,
    onDelete,
    block,
    isShowAddButton,
    handleGetIndex,
    handleMultiCopy,
    handleCheckField,
    handleChangeField,
    title,
    condition = false,
    chapter,
}: props) {
    const inputRef = useRef<HTMLInputElement | null>(null);
    const [structuresInChapter, setStructInChapter] = useAtom(structuresInChapterAtom);
    const [chapterStructItems, setChapterStructItems] = useState<DataStructureItem[]>([]);
    const [draftChapterStructureItems, setDraftChapterStructureItems] = useState<DataStructureItem[]>([]);
    const [draftText, setDraftText] = useState<string>('');
    const [openDialogStructDetail, setOpenDialogStructDetail] = useState<boolean>(false);
    const [listDataStructure] = useStructureDataAtom();
    const updateBlocks = useSetAtom(readWriteBlocksAtom);
    const setOpenDialogStruct = useSetAtom(openDialogStructAtom);
    const previewInputRef = useRef(null);
    const allUserEnecolors = useAtomValue(allUserEnecolorsAtom);
    const setTextInputRef = useSetAtom(textInputRefAtom);
    const setBlockId = useSetAtom(blockIdAtom);

    const selectedGroupsStruct = useMemo(() => {
        const _block = cloneDeep(block) as BlockUroidCharPrompt;
        return _block?.data?.groupsStruct?.filter((x) => _block?.data?.characterPrompt?.includes(x?.userInput)) ?? [];
    }, [block.data.groupsStruct]);

    const selectedGroupsText = useMemo(() => {
        const _block = cloneDeep(block) as BlockUroidCharPrompt;
        return _block?.data?.groupsText?.filter((x) => _block?.data?.characterPrompt?.includes(x?.userInput)) ?? [];
    }, [block.data.groupsText]);

    useEffect(() => {
        const _selectedStructureItemIds = selectedGroupsStruct
            ?.map((x) => x.dataStructId)
            ?.concat(selectedGroupsText?.map((x) => x.dataStructId));
        const _selectedStructureItems = structuresInChapter
            ?.map((x) => x.items)
            ?.flat()
            ?.filter((y) => _selectedStructureItemIds.includes(y.id));
        setChapterStructItems(_selectedStructureItems);
        setDraftChapterStructureItems(_selectedStructureItems);
    }, [selectedGroupsStruct, selectedGroupsText, structuresInChapter]);

    useEffect(() => {
        setDraftText(block?.data?.characterPrompt);
    }, [block?.data?.characterPrompt]);

    const handleSubmitStructItems = () => {
        const _block = cloneDeep(block);
        const listVarIndex = getListVarIndex(draftText);
        const listVar = listVarIndex.map((x) => x.value);
        handleUpdateBlockFields({
            field: 'characterPrompt',
            text: draftText,
            enecolors: allUserEnecolors,
            listDataStructure,
            selectedStructureItems: draftChapterStructureItems,
            updateBlocks,
            block: _block,
            listVar,
        });
        setChapterStructItems(draftChapterStructureItems);
        setOpenDialogStructDetail(false);
    };

    const handleClose = () => {
        setOpenDialogStructDetail(false);
        setDraftChapterStructureItems(chapterStructItems);
        setDraftText(block?.data?.characterPrompt);
    };

    const handleSelectStructItem = (_block: BlockUroidCharPrompt, event: any) => {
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
    const updateBlockField = (_block, inputValue) => {
        _block.data.characterPrompt = inputValue;
        const selectedGroupsStruct = block?.data?.groupsStruct?.filter((x) =>
            _block?.data?.characterPrompt?.includes(x?.userInput)
        );
        _block.data.groupsStruct = cloneDeep(selectedGroupsStruct);
        updateBlocks(_block);
    };
    const handleChangeOutPutText = (event) => {
        handleChangeDraftText({ block, event, setDraftText, draftText, updateBlockField });
        handleSelectStructItem(block, event);
    };
    const updateBlockFieldOnBackSpace = (
        _block: BlockUroidCharPrompt,
        x: {
            startIndex: number;
            endIndex: number;
            value: string;
        },
        _selectedStructureItems: DataStructureItem[]
    ) => {
        const text = block.data.characterPrompt.replace(x.value, '');
        const listVarIndex = getListVarIndex(text);
        const listVar = listVarIndex.map((x) => x.value);
        handleUpdateBlockFields({
            field: 'characterPrompt',
            text,
            selectedStructureItems: _selectedStructureItems,
            listDataStructure,
            enecolors: allUserEnecolors,
            updateBlocks,
            block: _block,
            listVar,
        });
    };

    const onPressBackSpace = (event) => {
        const _block = cloneDeep(block);
        handlePressBackSpace({
            _block,
            event,
            updateBlockFieldOnBackSpace,
            setDraftChapterStructureItems,
            structuresInChapter,
            draftText,
            setDraftText,
            draftChapterStructureItems,
        });
    };

    return (
        <div className={'h-full'}>
            <CardCustom
                isCopy={false}
                onCopy={onCopy}
                onDelete={onDelete}
                block={block}
                title={title}
                color={`${condition ? 'red' : '#1976D2'} `}
                handleMultiCopy={handleMultiCopy}
                handleGetIndex={handleGetIndex}
                isShowAddButton={isShowAddButton}
                className={`border-2 border-solid ${condition ? 'border-red-500' : 'border-[#1976D2]'}  min-w-[400px] max-w-[400px] 2xl:min-w-[600px] 2xl:max-w-[600px] h-full relative text-white`}
            >
                <FormControlLabel
                    name={'isUserAction'}
                    disabled={block.data.isNotShowForUser}
                    control={<Checkbox checked={block.data.isUserAction} onChange={handleCheckField} />}
                    label="ユーザー入力"
                    className={'text-black'}
                />
                <FormControlLabel
                    name={'isNotShowForUser'}
                    disabled={block.data.isUserAction}
                    control={<Checkbox checked={block.data.isNotShowForUser} onChange={handleCheckField} />}
                    label="ユーザーに表示しない"
                    className={'text-black'}
                />
                <ButtonAddVariableAndUserName
                    inputRef={inputRef}
                    block={block}
                    structuresInChapter={structuresInChapter}
                    setChapterStructItems={setChapterStructItems}
                    setDraftText={setDraftText}
                    setOpenDialogStructDetail={setOpenDialogStructDetail}
                    type={UROID_CHARPROMPT}
                    disabled={block.data.isUserAction}
                    selectedGroupsStruct={selectedGroupsStruct}
                    selectedGroupsText={selectedGroupsText}
                />
                <div className={'flex gap-3 my-3'}>
                    <CssTextField
                        maxRows={5}
                        inputRef={inputRef}
                        name={'characterPrompt'}
                        InputLabelProps={{ shrink: true }}
                        id="outlined-basic"
                        className={'w-full'}
                        placeholder={`${block.data.isUserAction ? 'ユーザー入力' : '入力してください。'}`}
                        multiline={true}
                        variant="outlined"
                        size={'small'}
                        value={openDialogStructDetail ? block?.data?.characterPrompt : draftText}
                        onChange={(e) => handleChangeOutPutText(e)}
                        onKeyDown={onPressBackSpace}
                        onClick={() => {
                            setTextInputRef(inputRef);
                            setBlockId(block?.id ?? '');
                        }}
                        disabled={block.data.isUserAction}
                    />
                    <ModalSelectDataStruct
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
                        chapter={chapter}
                    />
                </div>
            </CardCustom>
        </div>
    );
}

export default UroidCharPromptHeaderTemplate;
