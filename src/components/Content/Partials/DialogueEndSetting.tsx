import { zodResolver } from '@hookform/resolvers/zod';
import { Radio, TextField } from '@mui/material';
import { getFieldPath, getStructParentId } from '@src/common/getStructParentId';
import Dropdown from '@src/components/custom/Dropdown';
import ColorPicker from '@src/components/custom/chapter/ColorPicker';
import { DIALOGUE_END_SETTING } from '@src/configs/constants';
import { PLAN_TYPES } from '@src/constants/plan';
import useEnterprise from '@src/hooks/useEnterprise';
import { useAppSelector } from '@src/redux/store';
import { useStructureDataAtom } from '@src/store/atom/structureData.atom';
import { structureIdInnChapterAtom } from '@src/store/atom/structureIdsInChapter.atom';
import { userAtomWithStorage } from '@src/store/atom/user.atom';
import { BlockChatGptAnswer, CustomTheme, DataInputValues } from '@src/types/block';
import classNames from 'classnames';
import { useAtom } from 'jotai';
import { includes } from 'lodash';
import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

const schema = z.object({
    endButtonLabel: z.string().optional(),
    specialCharacterToEnd: z.string().optional(),
});

type promptAnswer = {
    endButtonLabel: string | number;
    specialCharacterToEnd: string | number;
    customTheme: {
        bgColor: string;
        textColor: string;
    };
};

type props = {
    block?: BlockChatGptAnswer;
    onChangeContinueType: (type: number) => void;
    onChangeContinueChatOption: (field: string, value: string | number | CustomTheme | DataInputValues) => void;
    handleChangeStorage: (dataInput: DataInputValues, parentId: string, fieldPath: string) => void;
};

const DialogueEndSetting = ({ block, onChangeContinueType, onChangeContinueChatOption, handleChangeStorage }: props) => {
    const [userInfo] = useAtom<any>(userAtomWithStorage);
    const { enterpriseStore } = useEnterprise(userInfo?.id);
    const [structureData] = useStructureDataAtom();
    const [ids] = useAtom(structureIdInnChapterAtom);
    const [bgColor, setBgColor] = useState(block?.data?.customTheme?.bgColor || '#c64a4a');
    const [textColor, setTextColor] = useState(block?.data?.customTheme?.textColor || '#ffffff');
    const studio = useAppSelector((state) => state.studioReducer.studio);
    const [isAdvanced, setIsAdvanced] = useState(false);

    const {
        register,
        watch,
        setValue,
        formState: { errors },
    } = useForm<promptAnswer>({
        resolver: zodResolver(schema),
        mode: 'all',
        defaultValues: {
            endButtonLabel: block?.data?.endButtonLabel || '言語生成AIとの対話を終了する',
            specialCharacterToEnd: block?.data?.specialCharacterToEnd || '',
        },
    });

    useEffect(() => {
        const specialCharacterToEnd = watch('specialCharacterToEnd');
        if (specialCharacterToEnd !== undefined) {
            onChangeContinueChatOption('specialCharacterToEnd', specialCharacterToEnd);
        }
    }, [watch('specialCharacterToEnd')]);

    useEffect(() => {
        const endButtonLabel = watch('endButtonLabel');
        if (endButtonLabel !== undefined) {
            onChangeContinueChatOption('endButtonLabel', endButtonLabel);
        }
    }, [watch('endButtonLabel')]);

    useEffect(() => {
        const theme: CustomTheme = {
            bgColor,
            textColor,
        };
        onChangeContinueChatOption('customTheme', theme);
    }, [bgColor, textColor]);

    const continueOptionErrors = useMemo(() => {
        switch (block?.data?.continueType) {
            case DIALOGUE_END_SETTING.EXIT_BUTTON: {
                if (!block?.data?.endButtonLabel) {
                    return 1;
                } else {
                    return 0;
                }
            }

            case DIALOGUE_END_SETTING.END_INPUT: {
                if (!block?.data?.specialCharacterToEnd) {
                    return 2;
                } else {
                    return 0;
                }
            }

            case DIALOGUE_END_SETTING.NUMBER_OF_ENDS: {
                if (!block?.data?.quantityAnswer) {
                    return 3;
                } else {
                    return 0;
                }
            }

            case DIALOGUE_END_SETTING.ENDING_TIME: {
                if (!block?.data?.timeoutAnswer || block?.data?.timeoutAnswer === '00:00') {
                    return 4;
                } else {
                    return 0;
                }
            }

            default: {
                return 0;
            }
        }
    }, [block]);

    useEffect(() => {
        const continueType = block?.data?.continueType;
        if (continueType === DIALOGUE_END_SETTING.EXIT_BUTTON) {
            setValue('endButtonLabel', block?.data?.endButtonLabel || '言語生成AIとの対話を終了する');
            setBgColor(block?.data?.customTheme?.bgColor || '#c64a4a');
            setTextColor(block?.data?.customTheme?.textColor || '#ffffff');
        } else {
            setValue('endButtonLabel', '');
            setBgColor('#c64a4a');
            setTextColor('#ffffff');
        }
        if (continueType !== DIALOGUE_END_SETTING.END_INPUT) {
            setValue('specialCharacterToEnd', '');
        }
    }, [block?.data?.continueType]);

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

    const structure =
        structureData
            ?.map((struct) => {
                if (includes(ids, struct.id)) return struct;
            })
            .filter((item) => item !== undefined) || [];

    const handleOnChange = (value: DataInputValues) => {
        const data: any = {
            dataInput: value,
            parentId: getStructParentId(structure, value.toString()),
            fieldPath: getFieldPath(structure, value.toString()),
        };
        onChangeContinueChatOption('dataEndInput', data);
    };

    const isShow = useMemo(() => {
        return (
            studio?.plan !== PLAN_TYPES.ENTERPRISE ||
            (studio?.plan == PLAN_TYPES.ENTERPRISE && !enterpriseStore?.disableEndButton)
        );
    }, [studio, enterpriseStore]);

    const handleOnChangeData = (field: string, value: DataInputValues) => {
        const parentId = getStructParentId(structure, value.toString())
        const fieldPath = getFieldPath(structure, value.toString())
        handleChangeStorage(value, parentId, fieldPath)
    };

    useEffect(() => {
        if (block.data.dataInput) {
            setIsAdvanced(true)
        }
    }, [block])

    return (
        <div className="flex flex-col mt-2 gap-y-2">
            <span className="block mx-auto text-sm font-bold mb-2">対話終了設定</span>
            <div className="grid grid-cols-10 text-sm gap-y-3">
                {isShow && (
                    <>
                        <>
                            <div className="flex items-center col-span-3">
                                <Radio
                                    checked={block?.data?.continueType === DIALOGUE_END_SETTING.EXIT_BUTTON}
                                    onClick={() => onChangeContinueType(DIALOGUE_END_SETTING.EXIT_BUTTON)}
                                    id="endButtonLabel"
                                    name="endButtonLabel"
                                    size="small"
                                    className="laptop:pl-0"
                                />
                                <label htmlFor="endButtonLabel" className="text-sm laptop:text-xs">
                                    終了ボタン
                                </label>
                            </div>
                            <div className="flex col-span-7 rounded-[5px] realtive">
                                <TextField
                                    multiline
                                    variant="outlined"
                                    disabled={block?.data?.continueType !== DIALOGUE_END_SETTING.EXIT_BUTTON}
                                    size="small"
                                    {...register('endButtonLabel')}
                                    error={continueOptionErrors === DIALOGUE_END_SETTING.EXIT_BUTTON}
                                    InputProps={{
                                        style: {
                                            color: textColor || '#ffffff',
                                            backgroundColor: bgColor || '#c64a4a',
                                        },
                                        disableUnderline: true,
                                    }}
                                    className={classNames(
                                        'w-full col-span-5 disabled:opacity-60 disabled:cursor-not-allowed outline-none border-[1px] border-[#393939]'
                                    )}
                                />
                                <div className="flex col-span-2 relative gap-x-[5px]">
                                    <div className="z-[99] flex items-center justify-center right-4">
                                        <ColorPicker
                                            key={`textColor`}
                                            icon={`text`}
                                            color={textColor}
                                            setColor={setTextColor}
                                            disabled={block?.data?.continueType !== DIALOGUE_END_SETTING.EXIT_BUTTON}
                                            className={`absolute top-[38px] left-[-320%]`}
                                        />
                                    </div>
                                    <div className="z-[99] flex items-center justify-center right-12">
                                        <ColorPicker
                                            key={`bgColor`}
                                            color={bgColor}
                                            setColor={setBgColor}
                                            disabled={block?.data?.continueType !== DIALOGUE_END_SETTING.EXIT_BUTTON}
                                            className={`absolute top-[38px] left-[-260%]`}
                                        />
                                    </div>
                                </div>
                            </div>
                        </>
                        <>
                            <div className="flex items-center justify-end col-span-12 h-8">
                                <button
                                    onClick={() => setIsAdvanced(!isAdvanced)}
                                    className={classNames(
                                        'bg-transparent border-[1px] border-gray-500 text-gray-500 w-[84px] flex justify-center items-center rounded cursor-pointer h-full transition-all',
                                        {
                                            '!bg-[#74aa9c] !border-none !text-white !font-bold':
                                                isAdvanced ||
                                                block?.data?.continueType !== DIALOGUE_END_SETTING.EXIT_BUTTON,
                                            disable: false,
                                        }
                                    )}
                                >
                                    Advanced
                                </button>
                            </div>
                        </>

                        {(isAdvanced || block?.data?.continueType !== DIALOGUE_END_SETTING.EXIT_BUTTON) && (
                            <>
                                <>
                                    <div className="flex items-center col-span-3">

                                        <label htmlFor="quantityAnswer" className="text-sm laptop:text-xs ml-[28px]">
                                            データ構造
                                        </label>
                                    </div>
                                    <div className="flex items-center col-span-7 gap-x-2">
                                        <Dropdown
                                            isInPutLabel={true}
                                            label='データの保存'
                                            dataSelect={dataSelect}
                                            value={block?.data?.dataInput}
                                            onChange={(event) => handleOnChangeData('dataInput', event.target.value)}
                                            minWidth={130}
                                            className={'w-full col-span-3 py-2 2xl:py-0 flex-1'}
                                        />
                                    </div>
                                </>
                                <>
                                    <div className="flex items-center col-span-3">
                                        <Radio
                                            onClick={() => onChangeContinueType(DIALOGUE_END_SETTING.END_INPUT)}
                                            checked={block?.data?.continueType === DIALOGUE_END_SETTING.END_INPUT}
                                            name="specialCharacterToEnd"
                                            id="specialCharacterToEnd"
                                            size="small"
                                            className="laptop:pl-0"
                                        />
                                        <label htmlFor="specialCharacterToEnd" className="text-sm laptop:text-xs">
                                            終了インプット
                                        </label>
                                    </div>
                                    <div className="col-span-7 w-full 2xl:mt-0 2xl:flex items-center gap-x-3 mt-[10px]">
                                        <TextField
                                            label="ユーザー入力アシスト（プレースホルダー）"
                                            variant="outlined"
                                            disabled={block?.data?.continueType !== DIALOGUE_END_SETTING.END_INPUT}
                                            size="small"
                                            {...register('specialCharacterToEnd')}
                                            error={continueOptionErrors === DIALOGUE_END_SETTING.END_INPUT}
                                            className={classNames(
                                                '2xl:w-[60%] w-full col-span-4 bg-transparent disabled:opacity-60 disabled:cursor-not-allowed text-black outline-none border-[1px] border-[#393939]'
                                            )}
                                        />
                                        <Dropdown
                                            isInPutLabel={true}
                                            label='データの保存'
                                            dataSelect={dataSelect}
                                            value={block?.data?.dataEndInput?.dataInput}
                                            disabled={block?.data?.continueType !== DIALOGUE_END_SETTING.END_INPUT}
                                            onChange={(event) => handleOnChange(event.target.value)}
                                            minWidth={130}
                                            className={'2xl:w-[40%] w-full col-span-3 py-2 2xl:py-0 flex-1'}
                                        />
                                    </div>
                                </>
                                <>
                                    <div className="flex items-center col-span-3">
                                        <Radio
                                            onClick={() => onChangeContinueType(DIALOGUE_END_SETTING.NUMBER_OF_ENDS)}
                                            checked={block?.data?.continueType === DIALOGUE_END_SETTING.NUMBER_OF_ENDS}
                                            name="quantityAnswer"
                                            id="quantityAnswer"
                                            size="small"
                                            className="laptop:pl-0"
                                        />
                                        <label htmlFor="quantityAnswer" className="text-sm laptop:text-xs">
                                            終了回数
                                        </label>
                                    </div>
                                    <div className="flex items-center col-span-7 gap-x-2">
                                        <TextField
                                            variant="outlined"
                                            disabled={block?.data?.continueType !== DIALOGUE_END_SETTING.NUMBER_OF_ENDS}
                                            size="small"
                                            value={block?.data?.quantityAnswer}
                                            onChange={(e) =>
                                                onChangeContinueChatOption(
                                                    'quantityAnswer',
                                                    +e.target.value.replace(/\D/g, '')
                                                )
                                            }
                                            error={continueOptionErrors === DIALOGUE_END_SETTING.NUMBER_OF_ENDS}
                                            className={classNames(
                                                'w-32 bg-transparent disabled:opacity-60 disabled:cursor-not-allowed text-black outline-none border-[1px] border-[#393939]'
                                            )}
                                        />
                                        <span className="text-sm laptop:text-xs">回の対話で終了</span>
                                    </div>
                                </>
                                <>
                                    <div className="flex items-center col-span-3">
                                        <Radio
                                            onClick={() => onChangeContinueType(DIALOGUE_END_SETTING.ENDING_TIME)}
                                            checked={block?.data?.continueType === DIALOGUE_END_SETTING.ENDING_TIME}
                                            name="timeoutAnswer"
                                            id="timeoutAnswer"
                                            size="small"
                                            className="laptop:pl-0"
                                        />
                                        <label htmlFor="timeoutAnswer" className="text-sm laptop:text-xs">
                                            終了時間
                                        </label>
                                    </div>
                                    <div className="flex items-center col-span-7 gap-x-2">
                                        <TextField
                                            variant="outlined"
                                            disabled={block?.data?.continueType !== DIALOGUE_END_SETTING.ENDING_TIME}
                                            error={continueOptionErrors === DIALOGUE_END_SETTING.ENDING_TIME}
                                            className={classNames(
                                                'w-20 bg-transparent disabled:opacity-60 disabled:cursor-not-allowed text-black outline-none border-[1px] border-[#393939]'
                                            )}
                                            size="small"
                                            value={
                                                block?.data?.timeoutAnswer
                                                    ? block?.data?.timeoutAnswer?.slice(0, 2)
                                                    : '00'
                                            }
                                            onChange={(e) => {
                                                const min = `0${+e.target.value.replace(/\D/g, '')}`.slice(-2);
                                                //@ts-ignore
                                                const seconds = block?.data?.timeoutAnswer
                                                    ? block?.data?.timeoutAnswer?.slice(-2)
                                                    : '00';
                                                const timeout = `${min}:${seconds}`;

                                                onChangeContinueChatOption('timeoutAnswer', timeout);
                                            }}
                                        />
                                        <span className="text-sm laptop:text-xs">分</span>
                                        <TextField
                                            variant="outlined"
                                            disabled={block?.data?.continueType !== DIALOGUE_END_SETTING.ENDING_TIME}
                                            error={continueOptionErrors === DIALOGUE_END_SETTING.ENDING_TIME}
                                            className={classNames(
                                                'w-20 bg-transparent disabled:opacity-60 disabled:cursor-not-allowed text-black outline-none border-[1px] border-[#393939]'
                                            )}
                                            size="small"
                                            value={
                                                block?.data?.timeoutAnswer
                                                    ? block?.data?.timeoutAnswer?.slice(-2)
                                                    : '00'
                                            }
                                            onChange={(e) => {
                                                const seconds = `0${+e.target.value.replace(/\D/g, '')}`.slice(-2);
                                                //@ts-ignore
                                                const min = block?.data?.timeoutAnswer
                                                    ? block?.data?.timeoutAnswer?.slice(0, 2)
                                                    : '00';
                                                if (+seconds > 59) return;
                                                const timeout = `${min}:${seconds}`;
                                                onChangeContinueChatOption('timeoutAnswer', timeout);
                                            }}
                                        />
                                        <span className="text-sm laptop:text-xs">秒後に終了</span>
                                    </div>
                                </>
                                <>
                                    <div className="flex items-center col-span-3">
                                        <Radio
                                            onClick={() => onChangeContinueType(DIALOGUE_END_SETTING.INFINITE)}
                                            checked={block?.data?.continueType === 5}
                                            name="continueType"
                                            id="continueType"
                                            size="small"
                                            className="laptop:pl-0"
                                        />
                                        <label htmlFor="continueType" className="text-sm laptop:text-xs">
                                            無限
                                        </label>
                                    </div>
                                </>
                            </>
                        )}
                    </>
                )}
            </div>
        </div>
    );
};

export default DialogueEndSetting;
