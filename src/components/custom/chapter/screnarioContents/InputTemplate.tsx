import React, { useEffect, useMemo, useState, memo } from 'react';
import CardCustom from '@src/components/custom/CardCustom';
import Dropdown from '@src/components/custom/Dropdown';
import TextField from '@mui/material/TextField';
import { useAtom, useSetAtom } from 'jotai';
import { useStructureDataAtom } from '@src/store/atom/structureData.atom';
import { readWriteBlocksAtom } from '@src/store/atom/blocks.atom';
import { cloneDeep, includes } from 'lodash';
import { structureIdInnChapterAtom } from '@src/store/atom/structureIdsInChapter.atom';
import { getFieldPath, getStructParentId } from '@src/common/getStructParentId';
import { BlockInput, DataInputValues } from '@src/types/block';
import { convertInputNumber } from '@src/common/convertNumber';
import { InputAdornment } from '@mui/material';

type props = {
    onDelete: () => void;
    onCopy: () => void;
    isNumberTemplate?: boolean;
    block: BlockInput;
    isShowAddButton?: boolean;
    handleGetIndex?: () => void;
    handleMultiCopy?: (type: string) => void;
};

const MAX = 9999;

function InputTemplate({
    onCopy,
    onDelete,
    isNumberTemplate,
    block,
    isShowAddButton,
    handleGetIndex,
    handleMultiCopy,
}: props) {
    const updateBlocks = useSetAtom(readWriteBlocksAtom);
    // const [newDataStruct] = useAtom(newDataStructureAtom)
    const [structureData] = useStructureDataAtom();
    const [ids] = useAtom(structureIdInnChapterAtom);
    const [maxText, setMaxText] = useState<string>('∞');
    const [inputValue, setInputValue] = useState({ min: '0', max: '1' });
    const [errors, setErrors] = useState({ min: false, max: false });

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

    useEffect(() => {
        setMaxText(String(block.data.maxText || '∞'));
    }, [block?.data?.maxText]);

    const handleOnChange = (field: string, value: DataInputValues) => {
        const _block = cloneDeep(block);
        _block.data[field] = value;
        if (field == 'dataInput') {
            _block.data.parentId = getStructParentId(structure, value.toString());
            _block.data.fieldPath = getFieldPath(structure, value.toString());
        }
        updateBlocks(_block);
    };

    const handleChangeMaxText = (e) => {
        const value = e.target.value;
        if (!/^[0-9]*$/.test(value)) return;
        if (Number(value) > MAX) return;
        setMaxText(value);
        const _block = cloneDeep(block);
        _block.data.maxText = Number(value);
        updateBlocks(_block);
    };

    useEffect(() => {
        if (isNumberTemplate) {
            setInputValue({
                min: block?.data?.min.toString(),
                max: block?.data?.max.toString(),
            });
        }
    }, []);

    const handleChange = (event) => {
        const { name, value } = event.target;

        setInputValue((prev) => ({ ...prev, [name]: value }));
        const newValue = Number(value);
        const min = Number(inputValue.min);
        const max = Number(inputValue.max);

        if (name == 'min' && newValue > max) {
            setErrors({ max: false, min: true });
        } else if (name == 'min' && newValue < max) {
            setErrors({ max: false, min: false });
        }

        if (name == 'max' && newValue < min && newValue > 0) {
            setErrors({ min: false, max: true });
        } else if (name == 'max' && newValue > min) {
            setErrors({ min: false, max: false });
        }

        if (name == 'min') {
            handleOnChange('min', newValue);
        } else {
            handleOnChange('max', newValue || '0');
        }

        if (value === '' || isNaN(value)) {
            setErrors((prev) => ({ ...prev, [name]: true }));
        }
    };

    return (
        <div className={'h-full'}>
            <CardCustom
                isCopy={true}
                onCopy={onCopy}
                onDelete={onDelete}
                block={block}
                title={'Input'}
                color={'#FF9C64'}
                handleMultiCopy={handleMultiCopy}
                handleGetIndex={handleGetIndex}
                isShowAddButton={isShowAddButton}
                className={
                    'border-2 border-solid border-[#FF9C64] min-w-[400px] max-w-[400px] 2xl:min-w-[600px] 2xl:max-w-[600px] h-full'
                }
            >
                <div className={`w-6 h-6 bg-[#FF9C64] absolute right-0 top-0`}></div>
                <div className={'flex gap-3 items-center'}>
                    <Dropdown
                        dataSelect={dataSelect}
                        value={block?.data?.dataInput}
                        onChange={(event) => handleOnChange('dataInput', event.target.value)}
                        minWidth={130}
                        className={'py-4 pr-5 flex-1'}
                    />
                    {/*<FormControlLabel control={<Checkbox checked={block.data.isEneColorBar}*/}
                    {/*                                     onChange={(event) => handleOnChangeStruct("isEneColorBar", event.target.checked)}/>}*/}
                    {/*                  label="エネカラーバー"/>*/}
                    <TextField
                        id="outlined-basic"
                        label="字制限"
                        variant="outlined"
                        InputProps={{
                            inputProps: {
                                min: 0,
                                max: MAX,
                                pattern: '[0-9]*',
                            },
                            endAdornment: <InputAdornment position="end">文字</InputAdornment>,
                        }}
                        value={maxText}
                        onFocus={() => maxText === '∞' && setMaxText('')}
                        onBlur={() => maxText === '' && setMaxText('∞')}
                        onChange={handleChangeMaxText}
                        size={'small'}
                        className={'basis-1/3'}
                    />
                </div>
                {isNumberTemplate && (
                    <div className={'flex pt-4 gap-2'}>
                        <TextField
                            id="min-value"
                            label="最小値"
                            name="min"
                            value={inputValue.min}
                            onChange={handleChange}
                            variant="outlined"
                            type="number"
                            size="small"
                            className={`w-1/3`}
                            error={errors.min}
                        />
                        <TextField
                            id="max-value"
                            label="最大値"
                            name="max"
                            value={inputValue.max}
                            onChange={handleChange}
                            variant="outlined"
                            type="number"
                            size="small"
                            className={`w-1/3`}
                            error={errors.max}
                        />
                    </div>
                )}
                <div className={`w-6 h-6 bg-[#FF9C64] absolute right-0 bottom-0`}></div>
            </CardCustom>
        </div>
    );
}

export default memo(InputTemplate);
