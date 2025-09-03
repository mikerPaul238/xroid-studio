import React, { MutableRefObject, useEffect, useMemo, useRef, useState } from 'react';
import CardCustom from '@src/components/custom/CardCustom';
import { cloneDeep, sortBy, isEqual, uniqWith, includes } from 'lodash';
import Dropdown from '@src/components/custom/Dropdown';
import { useAtom, useAtomValue, useSetAtom } from 'jotai';
import { getId } from '@src/common/getId';
import TextField from '@mui/material/TextField';
import Modal from '@src/components/custom/Modal';
import { FaRegCopy } from 'react-icons/fa6';
import { AiOutlineDownload } from 'react-icons/ai';
import {
    DATA_SELECT_STRUCTURE,
    MULTI_TURN_PROMPT,
    SINGLE_TURN_PROMPT,
    SINGLE_TURN_AI_PROMPT,
    TEXT_V2,
    UROID_DES,
    UROID_CHARPROMPT,
} from '@src/configs/constants';
import { structureIdInnChapterAtom } from '@src/store/atom/structureIdsInChapter.atom';
import { Chapter, DataStructureItem, NewDataStructure } from '@src/types/types';
import { IconButton } from '@mui/material';
import { mapDataToAddIndex } from '@src/common/mapDataToAddIndex';
import { handleAddBlock } from '@src/components/custom/chapter/contents/common/handleAddBlock';
import { blocksAtom, readWriteBlocksAtom } from '@src/store/atom/blocks.atom';
import { useScrollToBottomPage } from '@src/hooks/useScrollToBottomPage';
import { getFieldPath, getStructParentId } from '@src/common/getStructParentId';
import {
    BlockPrompt,
    BlockText,
    BlockInputEnecolorText,
    BlockPromptInput,
    BlockUroidCharPrompt,
    BlockURoidDescription,
    DataInput,
    GroupStruct,
} from '@src/types/block';
import { textInputRefAtom } from '@src/store/atom/textInputRef.atom';
import { blockIdAtom } from '@src/store/atom/blockId.atom';
import { useStructureDataAtom } from '@src/store/atom/structureData.atom';
import { structuresInChapterAtom } from '@src/store/atom/structuresInChapter.atom';
import { enecolorsAtom } from '@src/store/atom/enecolors.atom';
import { VirtuosoHandle } from 'react-virtuoso';
import { iconImg } from '@src/components/assets/image/icon';
import Button from '@mui/material/Button';
import { focusInputPromptAtom } from '@src/store/atom/focusInputPrompt.atom';
import { toast } from 'react-toastify';
import AddIcon from '@mui/icons-material/Add';
import CreateParamModal from './component/ModalCreateParam';
import { checkValidateStructures } from '@src/common/checkValidateStructures';
import { handleSubmitStructures } from '@src/common/handleSubmitStructures';
import { listDataStructureOldAtom } from '@src/store/atom/listDataStructureOld.atom';
import { getDataStructure } from '@src/common/commonApis/dataStructure';
import { listDataStructureNoSnapAtom } from '@src/store/atom/listDataStructureNoSnapAtom';
import { useSelector } from 'react-redux';
import { handleUpdateBlockFields } from '@src/common/handleUpdateBlockFields';
import { allUserEnecolorsAtom } from '@src/store/atom/allUserEnecolors.atom';
import { getListVarIndex } from '@src/common/getListVarIndex';
import { FaRegArrowAltCircleRight } from 'react-icons/fa';

type props = {
    data: NewDataStructure;
    structure: NewDataStructure[];
    setStructure: React.Dispatch<React.SetStateAction<NewDataStructure[]>>;
    setSelected: React.Dispatch<React.SetStateAction<NewDataStructure[]>>;
    setChapter: React.Dispatch<React.SetStateAction<Chapter>>;
    virtuosoRef?: MutableRefObject<VirtuosoHandle | null>;
};

function StructureItems({ data, structure, setStructure = () => {}, setSelected, setChapter, virtuosoRef }: props) {
    const [items, setItems] = useState<any>(data?.items);
    const [name, setName] = useState<string>(data?.name);
    const [confirmDelete, setConfirmDelete] = useState<boolean>(false);
    const [indexDelete, setIndexDelete] = useState<number>(0);
    const [confirmRemove, setConfirmRemove] = useState<boolean>(false);
    const [ids, setIds] = useAtom(structureIdInnChapterAtom);
    const [blocks, setBlocks] = useAtom(blocksAtom);
    const { setDummyAdd } = useScrollToBottomPage({ virtuosoRef });
    const updateBlocks = useSetAtom(readWriteBlocksAtom);
    const textInputRef = useAtomValue(textInputRefAtom);
    const blockId = useAtomValue(blockIdAtom);
    const block = blocks?.find((x) => x.id === blockId);
    const [structuresInChapter] = useAtom(structuresInChapterAtom);
    const enecolors = useAtomValue(enecolorsAtom);
    const focusInputPrompt = useAtomValue(focusInputPromptAtom);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [itemCreate, setItemCreate] = useState({ fieldPath: '', type: DATA_SELECT_STRUCTURE[0].value });
    const [DataStructure] = useStructureDataAtom();
    const [listDataStructure, setListDataStructure] = useAtom(listDataStructureNoSnapAtom);
    const [listDataStructureOld, setListDataStructureOld] = useAtom(listDataStructureOldAtom);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [arrValuePrompt, setArrValuePrompt] = useState([]);
    const [draftText, setDraftText] = useState<string>('');
    const allUserEnecolors = useAtomValue(allUserEnecolorsAtom);
    const [structureData] = useStructureDataAtom();
    const focusValue = useSelector((state: any) => state.focusReducer.value);
    const previousFocusValue = useRef(focusValue);

    useEffect(() => {
        if (previousFocusValue.current !== focusValue) {
            setDraftText(block?.data[focusValue] || '');
        }
    }, [block?.data[focusValue]]);

    const structureList = useMemo(() => {
        return (
            structureData
                ?.map((struct) => {
                    if (includes(ids, struct.id)) return struct;
                })
                .filter((item) => item !== undefined) || []
        );
    }, [structureData, ids]);

    useEffect(() => {
        const _block = cloneDeep(block);
        if (focusValue && _block)
            handleUpdateBlockFields({
                text: draftText,
                field: focusValue,
                enecolors: allUserEnecolors,
                listDataStructure: structureList,
                selectedStructureItems: uniqWith(arrValuePrompt, isEqual),
                updateBlocks,
                block: _block as BlockText | BlockInputEnecolorText,
                getListTotalVar,
            });
    }, [draftText]);

    const getListTotalVar = (block: BlockPrompt | BlockPromptInput) => {
        const listVarIndex1 = getListVarIndex(block.data.characterPrompt1);
        const listVarIndex2 = getListVarIndex(block.data.characterPrompt2);
        const listVarIndex3 = getListVarIndex(block.data.adminPrompt1);
        const listVarIndex4 = getListVarIndex(block.data.adminPrompt2);
        const listVarIndex5 = getListVarIndex(block.data.userInput);
        const listTotalVarIndex = listVarIndex1.concat(listVarIndex2, listVarIndex3, listVarIndex4, listVarIndex5);
        return uniqWith(listTotalVarIndex, isEqual).map((x) => x.value);
    };

    const getListDataStructure = async () => {
        setIsLoading(true);
        try {
            let result = await getDataStructure(data.folderId);
            let dataSort = sortBy(result?.dataStructures, ['index'], ['asc']);
            setListDataStructure(dataSort);
            setListDataStructureOld(dataSort);
        } catch (err) {
            console.log(err);
        } finally {
            setIsLoading(false);
        }
    };
    const handleCreate = () => {
        setItemCreate({ fieldPath: '', type: DATA_SELECT_STRUCTURE[0].value });
        setIsModalOpen(true);
    };

    useEffect(() => {
        const dataStructIds = block?.data.groupsStruct.map(item => ({ id: item.dataStructId }));
        setArrValuePrompt(dataStructIds)
    }, [block?.data.groupsStruct])

    const handleAddStructureItem = () => {
        setIsModalOpen(false);
        var newData = [...listDataStructure];
        const idx = listDataStructure.findIndex((item) => item.id === data.id);
        if (idx !== -1) {
            newData[idx] = {
                ...newData[idx],
                items: [
                    ...newData[idx].items,
                    {
                        id: getId('storageItem_', 10),
                        type: itemCreate.type,
                        fieldPath: itemCreate.fieldPath,
                        isDeleted: false,
                    },
                ],
            };
        }
        handleSubmitStructures({
            setIsLoading,
            listDataStructureOld: listDataStructureOld,
            getListDataStructure,
            listDataStructure: newData,
            checkValidate: () => checkValidateStructures({ listDataStructure: newData }),
            selectedStructFolderId: data.folderId,
        });
    };
    const onchangeName = (e) => {
        setName(e.target.value);
        data.name = e.target.value;
    };

    const handleEditItemName = (e) => {
        setItemCreate((prevItemCreate) => ({
            ...prevItemCreate,
            fieldPath: e.target.value,
        }));
    };
    const handleDelete = (index: number) => {
        const _items = cloneDeep(items);
        _items.splice(index, 1);
        setItems(_items);
        data.items = _items;
        setConfirmDelete(false);
    };

    const handleRemoveStructure = () => {
        const selectData = cloneDeep(structure);
        selectData.find((i: any) => i.id === data.id).isCheckInChapter = false;
        setStructure(selectData);
        setConfirmRemove(false);
        const _ids = cloneDeep(ids);
        _ids.splice(_ids.indexOf(data.id), 1);
        setIds(ids);
        setSelected(selectData.filter((item) => item.isCheckInChapter));
        setChapter({ dataStructureIds: _ids });
    };

    const handleSelect = (e) => {
        setItemCreate((prevItemCreate) => ({
            ...prevItemCreate,
            type: e.target.value,
        }));
    };

    const onAddBlock = (type: string, id: string) => {
        const textInput = {
            dataInput: id,
            parentId: getStructParentId(structure, id.toString()),
            fieldPath: getFieldPath(structure, id.toString()),
        } satisfies DataInput;
        handleAddBlock({
            url: '',
            selectedTextSetting: null,
            blockIndex: undefined,
            setDummyAdd: setDummyAdd,
            setBlocks: setBlocks,
            actionCharacter: [],
            mapDataToAddIndex: mapDataToAddIndex,
            type: type,
            blocks: blocks,
            textInput,
        });
    };

    const handleSelectStructureItem = (item: DataStructureItem, fieldPath: string) => {
        if (!item) return;
        setArrValuePrompt((prev) => [...prev, { id: item.id }])

        const specialText = fieldPath;
        const inputElement = textInputRef?.current;
        if (!inputElement) return;
        const { selectionStart, selectionEnd } = inputElement;
        const currentValue = inputElement.value;
        const isSpecialExist = currentValue.includes(specialText);
        if (isSpecialExist) inputElement.value = currentValue.replace(specialText, '');
        else
            inputElement.value = `${currentValue.slice(0, selectionStart)}${specialText}${currentValue.slice(selectionEnd)}`;
        inputElement.selectionStart = selectionStart + specialText.length;
        inputElement.selectionEnd = selectionStart + specialText.length;
        inputElement.focus();

        switch (block.type) {
            case TEXT_V2:
                const _block1 = cloneDeep(block) as BlockText;
                _block1.data.message.japanese = inputElement.value;
                updateGroupStructAndGroupText(_block1, item, isSpecialExist);
                return;
            case UROID_DES:
                const _block2 = cloneDeep(block) as BlockURoidDescription;
                _block2.data.description = inputElement.value;
                updateGroupStructAndGroupText(_block2, item, isSpecialExist);
                return;
            case UROID_CHARPROMPT:
                const _block3 = cloneDeep(block) as BlockUroidCharPrompt;
                _block3.data.characterPrompt = inputElement.value;
                updateGroupStructAndGroupText(_block3, item, isSpecialExist);
                return;
            case SINGLE_TURN_AI_PROMPT:
            case SINGLE_TURN_PROMPT:
            case MULTI_TURN_PROMPT:
                if (!focusInputPrompt) return;
                const _block4 = cloneDeep(block) as BlockPrompt;
                _block4.data[focusInputPrompt] = inputElement.value;
                updateGroupStructAndGroupText(_block4, item, isSpecialExist);
                return;
            default:
                return;
        }
    };

    const updateGroupStructAndGroupText = (
        _block:
            | BlockText
            | BlockURoidDescription
            | BlockUroidCharPrompt
            | BlockPrompt,
        item: DataStructureItem,
        isSpecialExist: boolean
    ) => {
        // add groupStruct and groupText
        !isSpecialExist
            ? _block.data.groupsStruct.push({
                dataStructId: item.id,
                parentId: getStructParentId(structureList, item.id),
                userInput: `{{${getFieldPath(structureList, item.id)}}}`,
            } satisfies GroupStruct)
            : (_block.data.groupsStruct = _block.data.groupsStruct.filter((x) => x.dataStructId !== item.id));
        updateBlocks(_block);
    };
    const handleCopy = (e, name: string, fieldPath: string) => {
        e?.stopPropagation();

        navigator.clipboard
            .writeText(`{{${name}:${fieldPath}}}`)
            .then(() => toast.success('コピーしました'))
            .catch((err) => {
                console.error('Error copying text:', err);
                toast.error('コピーに失敗しました');
            });
    };

    return (
        <div className={'h-full w-full'}>
            <div className={'rounded-md bg-white'}>
                <div className={'flex justify-between pt-5'}>
                    <TextField
                        disabled={true}
                        className={'bg-white pl-3'}
                        variant="standard"
                        placeholder={'題名'}
                        size={'small'}
                        value={name}
                        onChange={(e) => {
                            onchangeName(e);
                        }}
                        InputProps={{ disableUnderline: true }}
                    />
                    {/*<DeleteOutlineOutlinedIcon onClick={() => setConfirmRemove(true)}*/}
                    {/*                           className={'cursor-pointer'}/>*/}
                </div>
                <div className={'pb-4'}>
                    {data?.items?.map((i, index: number) => {
                        if (!i?.id) return null;
                        return (
                            <Button
                                key={index}
                                className={`p-2 bg-[#F5F7FB] my-3 rounded-md min-w-[170px]`}
                                onClick={() => handleSelectStructureItem(i, `{{${name}:${i.fieldPath}}}`)}
                            >
                                <div
                                    className={`m-auto ${
                                        textInputRef?.current &&
                                        textInputRef?.current.value.includes(`{{${name}:${i.fieldPath}}}`) &&
                                        'border-2 border-solid border-darkBlue'
                                    }`}
                                >
                                    <CardCustom
                                        isDataStruct={true}
                                        isClose={false}
                                        onDelete={() => {
                                            setIndexDelete(index);
                                            setConfirmDelete(true);
                                        }}
                                    >
                                        <div className={'flex gap-2 items-center'}>
                                            <div>
                                                <TextField
                                                    disabled={true}
                                                    fullWidth={true}
                                                    className={'my-3'}
                                                    size={'small'}
                                                    multiline={true}
                                                    label={'変数名'}
                                                    defaultValue={'new'}
                                                    value={i?.fieldPath}
                                                />

                                                <Dropdown
                                                    dataSelect={DATA_SELECT_STRUCTURE}
                                                    className={'w-full'}
                                                    value={i?.type}
                                                    disabled={true}
                                                    renderValue={'文字列'}
                                                />
                                            </div>
                                            <div className={`flex gap-2 flex-col pt-[12px]`}>
                                                <FaRegCopy
                                                    onClick={(e) => handleCopy(e, name, i?.fieldPath)}
                                                    className={`text-[26px] ml-[5px] mt-[3px] text-gray-400 hover:text-blue-500 cursor-pointer`}
                                                />
                                                <AiOutlineDownload
                                                    className={`text-[26px] ml-[5px] mt-[3px] text-gray-400 hover:text-green-500 cursor-pointer`}
                                                    onClick={(e) => {
                                                        e?.stopPropagation();
                                                        onAddBlock('textInput', i.id);
                                                    }}
                                                />
                                                <FaRegArrowAltCircleRight
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleSelectStructureItem(i, `{{${name}:${i.fieldPath}}}`);
                                                    }}
                                                    className={`text-[28px] ml-[5px] mt-[3px] ${
                                                        textInputRef?.current &&
                                                        textInputRef?.current.value.includes(
                                                            `{{${name}:${i.fieldPath}}}`
                                                        )
                                                            ? 'text-gray-400 cursor-not-allowed'
                                                            : 'text-[#978E91] hover:text-blue-500 cursor-pointer'
                                                    }`}
                                                />
                                            </div>
                                        </div>
                                    </CardCustom>
                                </div>
                            </Button>
                        );
                    })}
                    <div
                        className={
                            'bg-[#F5F7FB] h-[70px] rounded-md mx-4 flex items-center border border-1 border-dashed'
                        }
                        onClick={handleCreate}
                    >
                        <IconButton className={'rounded-full w-[50px] h-[50px] m-auto'}>
                            <AddIcon className={'m-auto'} />
                        </IconButton>
                    </div>
                </div>
            </div>
            {confirmRemove && (
                <Modal
                    open={confirmRemove}
                    setOpen={setConfirmRemove}
                    btnSubmit={'OK'}
                    onSubmit={handleRemoveStructure}
                    handleClose={() => setConfirmRemove(false)}
                    title={'このデータを削除しますか？'}
                    actionPosition={'center'}
                />
            )}
            {
                <Modal
                    open={confirmDelete}
                    setOpen={setConfirmDelete}
                    btnSubmit={'OK'}
                    onSubmit={() => handleDelete(indexDelete)}
                    handleClose={() => setConfirmDelete(false)}
                    title={'ファイルを削除しますか？'}
                />
            }
            <CreateParamModal
                open={isModalOpen}
                setOpen={setIsModalOpen}
                handleEditItemName={handleEditItemName}
                handleSelect={handleSelect}
                handleAddStructureItem={handleAddStructureItem}
                itemCreate={itemCreate}
            />
        </div>
    );
}

export default StructureItems;
