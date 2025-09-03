import React, { useEffect, useMemo } from 'react';
import CardCustom from '@src/components/custom/CardCustom';
import Dropdown from '@src/components/custom/Dropdown';
import TextField from '@mui/material/TextField';
import { Button, ListItemText, OutlinedInput } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { useAtom, useSetAtom } from 'jotai';
import { useStructureDataAtom } from '@src/store/atom/structureData.atom';
import { readWriteBlocksAtom } from '@src/store/atom/blocks.atom';
import DeleteIcon from '@mui/icons-material/Delete';
import { cloneDeep, includes } from 'lodash';
import { structureIdInnChapterAtom } from '@src/store/atom/structureIdsInChapter.atom';
import { getFieldPath, getStructParentId } from '@src/common/getStructParentId';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import { BlockChoice, DataChoiceValue } from '@src/types/block';

type props = {
    onDelete: () => void;
    onCopy: () => void;
    block: BlockChoice;
    structureIds: any;
    isShowAddButton?: boolean;
    handleGetIndex?: () => void;
    handleMultiCopy?: (type: string) => void;
};

const NUMBERS_OF_ANSWER = [1, 2, 3, 4];

function ChoiceTemplate({
    onDelete,
    onCopy,
    block,
    structureIds,
    isShowAddButton,
    handleGetIndex,
    handleMultiCopy,
}: props) {
    // const [newDataStruct] = useAtom(newDataStructureAtom)
    const [structureData] = useStructureDataAtom();
    const [ids] = useAtom(structureIdInnChapterAtom);
    const updateBlocks = useSetAtom(readWriteBlocksAtom);

    const dataSelect = useMemo(() => {
        let result = [];
        if (structureData?.length && structureIds?.length) {
            const selectedStruct = structureData.filter((data) => structureIds.includes(data.id));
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
    }, [structureData, structureIds]);

    const structure =
        structureData
            ?.map((struct) => {
                if (includes(ids, struct.id)) return struct;
            })
            .filter((item) => item !== undefined) || [];

    const handleOnChangeChoice = (field: string, value: DataChoiceValue) => {
        const _block = cloneDeep(block);
        _block.data[field] = value;

        if (field === 'answerNumber') {
            let resultData = []
            for (let index = 0; index < Number(value); index++) {
                resultData.push({
                    dataInput: '',
                    parentId: '',
                    fieldPath: ''
                })
            }
            _block.data.resultData = resultData
        }
        updateBlocks(_block);
    };
    const onDeleteReferenceItem = (idx: number) => {
        const newData = [...block?.data.referenceData];
        newData.splice(idx, 1);
        handleOnChangeChoice('referenceData', newData);
    };

    useEffect(() => {
        const _block = cloneDeep(block);
        if (_block?.data.referenceData?.length < _block?.data.resultData?.length) {
            _block?.data.resultData.pop();
            _block.data.answerNumber = _block?.data.resultData?.length
            updateBlocks(_block);
        }
    }, [
        block?.data.referenceData?.length
    ])

    return (
        <div>
            <CardCustom
                isCopy={true}
                onCopy={onCopy}
                onDelete={onDelete}
                block={block}
                title={'Choice'}
                color={'#d8a57c'}
                handleGetIndex={handleGetIndex}
                handleMultiCopy={handleMultiCopy}
                isShowAddButton={isShowAddButton}
                className={
                    'border-2 pt-3 border-solid border-[#d8a57c] min-w-[400px] max-w-[400px] 2xl:min-w-[600px] 2xl:max-w-[600px]'
                }
            >
                <div className={`w-6 h-6 bg-[#d8a57c] absolute right-0 top-0`}></div>
                <span className="font-bold text-xs">選択肢</span>
                {block?.data?.referenceData?.map((item, index) => {
                    return (
                        <div key={index}>
                            <div className={'w-full flex justify-between items-center'}>
                                <span className="pr-[15px]">{index + 1}</span>
                                {!item.dataInput && (
                                    <div className="w-1/2 pr-1">
                                        <TextField
                                            id="outlined-required"
                                            label="出力テキスト"
                                            size={'small'}
                                            defaultValue=""
                                            className="w-full pr-3"
                                            value={item.fixedValue}
                                            onChange={(e) => {
                                                const newData = [...block.data.referenceData];
                                                newData[index].fixedValue = e.target.value;
                                                handleOnChangeChoice('referenceData', newData);
                                            }}
                                        />
                                    </div>
                                )}
                                <div className={!item.dataInput ? 'w-1/2 pl-2' : 'w-full'}>
                                    <Dropdown
                                        dataSelect={dataSelect}
                                        value={item.dataInput}
                                        onChange={(e) => {
                                            const newData = [...block.data.referenceData];
                                            newData[index].dataInput = e.target.value;
                                            newData[index].parentId = getStructParentId(
                                                structure,
                                                e.target.value.toString()
                                            );
                                            handleOnChangeChoice('referenceData', newData);
                                        }}
                                        isInPutLabel={true}
                                        label={'出力データ'}
                                        className={'flex-1 py-3 pr-5'}
                                    />
                                </div>
                                {block.data.referenceData.length > 1 && (
                                    <DeleteIcon color={'action'} onClick={() => onDeleteReferenceItem(index)} />
                                )}
                            </div>
                        </div>
                    );
                })}
                <div className="flex justify-center items-center">
                    <Button
                        variant="outlined"
                        color="primary"
                        startIcon={<AddIcon />}
                        onClick={() => {
                            const newData = [...block.data.referenceData];
                            newData.push({
                                fixedValue: '',
                                dataInput: '',
                            });
                            handleOnChangeChoice('referenceData', newData);
                        }}
                        className="border-dashed border-2 border-gray-400 text-gray-700 px-4 py-2 w-full"
                    >
                        選択を追加してください
                    </Button>
                </div>
                <div
                    className={'flex flex-col gap-2 text-xs mt-4'}
                    style={{ borderTop: `1px dashed #A0AB9F`, paddingTop: '25px' }}
                >
                    <FormControl sx={{ width: 80 }} size="small">
                        <InputLabel id="select-label">選択数</InputLabel>
                        <Select
                            labelId="select-label"
                            id="demo-select"
                            value={block?.data?.answerNumber || NUMBERS_OF_ANSWER[0]}
                            onChange={(e) => handleOnChangeChoice('answerNumber', Number(e.target.value))}
                            input={<OutlinedInput label="選択数" />}
                        >
                            {block?.data?.referenceData.map((number, index) => {
                                const numberIndex = index + 1;
                                return (
                                    <MenuItem key={numberIndex} value={numberIndex}>
                                        <ListItemText primary={numberIndex} />
                                    </MenuItem>
                                );
                            })}
                        </Select>
                    </FormControl>
                    {block?.data?.resultData?.map((item, index) => {
                        return (
                            <div key={index}>
                                <Dropdown
                                    dataSelect={dataSelect}
                                    isInPutLabel={true}
                                    label={'保存先'}
                                    value={item.dataInput}
                                    onChange={(e) => {
                                        const newData = [...block.data.resultData];
                                        newData[index].dataInput = e.target.value;
                                        newData[index].fieldPath = getFieldPath(
                                            structure,
                                            e.target.value.toString()
                                        );
                                        newData[index].parentId = getStructParentId(
                                            structure,
                                            e.target.value.toString()
                                        );
                                        handleOnChangeChoice('resultData', newData);
                                    }}
                                    className={'py-1 pr-5'}
                                    renderValue={'参照'}
                                />
                            </div>
                        );
                    })}
                </div>

                <div className={`w-6 h-6 bg-[#d8a57c] absolute right-0 bottom-0`}></div>
            </CardCustom>
        </div>
    );
}

export default ChoiceTemplate;
