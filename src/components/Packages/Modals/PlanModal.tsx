import { zodResolver } from '@hookform/resolvers/zod';
import FieldTitle from '@src/components/Common/Form/FieldTitle';
import { Plan } from '@src/types/types';
import { Button, Input, InputNumber, Modal, Select } from 'antd';
import React, { useEffect, useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { z } from 'zod';
import { TActionType } from '../PackageTab';
import PlanApi from '@src/common/commonApis/planApi';
import { CiCircleRemove } from 'react-icons/ci';
import { getTimeLabel, getTimeLabelV2, PLAN_TYPES, TIME_INTERVAL_TYPES } from '@src/constants/plan';
import { getPlanName } from '@src/utils/studio';
const { Option } = Select;

type PlanModalProps = {
    open: boolean;
    onClose: () => void;
    value: Plan | null;
    onRefresh: () => void;
    action: TActionType;
};

const schema = z
    .object({
        name: z.enum(Object.values(PLAN_TYPES) as [string, ...string[]], {
            message: '選んでください',
        }),
        interval: z.enum(Object.values(TIME_INTERVAL_TYPES) as [string, ...string[]], {
            message: '選んでください',
        }),
        type: z.enum(Object.values(TIME_INTERVAL_TYPES) as [string, ...string[]], {
            message: '選んでください',
        }),
        index: z.number().optional().default(0),
        amount: z.number().optional().default(0),
        intervalCount: z.number().optional().default(0),
        discount: z.number().optional().default(0),
        description: z.string().min(1, { message: '必ず入力してください' }),
        priceId: z.string().min(1, { message: '必ず入力してください' }),
        benefits: z.array(z.string()).optional(),
        isDeleted: z.boolean(),
    })

    .refine(
        (value) => {
            const isValid = value.name.trim() !== '';
            if (isValid) {
                return true;
            }
            return false;
        },
        {
            message: '必ず入力してください',
            path: ['name'],
        }
    )
    .refine(
        (value) => {
            const isValid = value.priceId.trim() !== '';
            if (isValid) {
                return true;
            }
            return false;
        },
        {
            message: '必ず入力してください',
            path: ['priceId'],
        }
    )
    .refine(
        (value) => {
            const isValid = value.interval.trim() !== '';
            if (isValid) {
                return true;
            }
            return false;
        },
        {
            message: 'interval',
            path: ['interval'],
        }
    );

const PlanModal: React.FC<PlanModalProps> = ({ open, onClose, value, action, onRefresh }) => {
    const [confirmLoading, setConfirmLoading] = useState<boolean>(false);
    const [inputFields, setInputFields] = useState<string[]>(['']);
    const [inputValues, setInputValues] = useState<string[]>(['']);

    const {
        register,
        control,
        handleSubmit,
        reset,
        formState: { errors },
    } = useForm({
        resolver: zodResolver(schema),
        defaultValues: {
            name: value?.name || '',
            interval: value?.interval || '',
            amount: Number(value?.amount) || 0,
            intervalCount: Number(value?.intervalCount) || 0,
            type: value?.type || '',
            index: Number(value?.index) || 0,
            discount: Number(value?.discount) || 0,
            description: value?.description || '',
            priceId: value?.priceId || '',
            benefits: [],
            isDeleted: Boolean(value?.isDeleted) || false,
        },
    });
    const title = useMemo(() => {
        switch (action) {
            case 'edit':
                return 'プランの編集';
            case 'create':
                return 'プランの追加';
            default:
                return 'プラン';
        }
    }, [action]);

    const handleAddInput = () => {
        setInputFields([...inputFields, '']);
        setInputValues([...inputValues, '']);
    };

    const handleRemoveField = (indexToRemove: number) => {
        const updatedFields = inputFields.filter((_, index) => index !== indexToRemove);
        const updatedValues = inputValues.filter((_, index) => index !== indexToRemove);
        setInputFields(updatedFields);
        setInputValues(updatedValues);
    };

    const handleInputChange = (index: number, value: string) => {
        const updatedValues = [...inputValues];
        updatedValues[index] = value;
        setInputValues(updatedValues);
    };

    const onFormSubmit = async (data) => {
        setConfirmLoading(true);
        switch (action) {
            case 'create':
                await PlanApi.create({
                    name: data?.name || '',
                    interval: data?.interval || '',
                    amount: data?.amount || 0,
                    type: data?.type || '',
                    index: data?.index || 0,
                    intervalCount: data?.intervalCount || 0,
                    discount: data?.discount || 0,
                    description: data?.description || '',
                    priceId: data?.priceId || '',
                    benefits: inputValues.filter((benefit) => benefit !== ''),
                    isDeleted: false,
                })
                    .then(() => {
                        onRefresh();
                        toast.success('更新しました');
                        onClose();
                    })
                    .catch((error) => {
                        if (error instanceof Error) {
                            toast.error(error.message);
                        } else {
                            toast.error('システムが発生しました');
                        }
                    })
                    .finally(() => {
                        setConfirmLoading(false);
                    });
                break;
            case 'edit':
                await PlanApi.update(
                    {
                        name: data?.name || '',
                        interval: data?.interval || '',
                        amount: data?.amount || 0,
                        type: data?.type || '',
                        index: data?.index || 0,
                        intervalCount: data?.intervalCount || 0,
                        discount: data?.discount || 0,
                        description: data?.description || '',
                        priceId: data?.priceId || '',
                        benefits: inputValues.filter((benefit) => benefit !== ''),
                        isDeleted: false,
                    },
                    value?.id
                )
                    .then(() => {
                        onRefresh();
                        toast.success('更新しました');
                        onClose();
                    })
                    .catch((error) => {
                        if (error instanceof Error) {
                            toast.error(error.message);
                        } else {
                            toast.error('システムが発生しました');
                        }
                    })
                    .finally(() => {
                        setConfirmLoading(false);
                    });
                break;
            default:
        }
    };

    useEffect(() => {
        if (open) {
            reset({
                name: value?.name || '',
                interval: value?.interval || 'monthly',
                type: value?.type || 'monthly',
                amount: Number(value?.amount) || 0,
                index: Number(value?.index) || 0,
                intervalCount: Number(value?.intervalCount) || 1,
                discount: Number(value?.discount) || 0,
                description: value?.description || '',
                priceId: value?.priceId || '',
                benefits: [],
                isDeleted: Boolean(value?.isDeleted) || false,
            });
            if (value?.benefits && Array.isArray(value?.benefits)) {
                setInputFields(value.benefits);
                setInputValues(value.benefits);
            }
        }
    }, [value, open, reset]);

    return (
        <Modal
            centered
            open={open}
            title={title}
            onCancel={onClose}
            onOk={handleSubmit(onFormSubmit)}
            okText="保存"
            confirmLoading={confirmLoading}
            className="w-[1040px]"
        >
            <form onSubmit={handleSubmit(onFormSubmit)} className="!grid grid-cols-[1fr_1fr] gap-[17px]">
                <div className="space-y-4">
                    <div className="flex gap-5">
                        <div className="w-full">
                            <FieldTitle name="課金" required />
                            <Controller
                                name="amount"
                                {...register('amount')}
                                control={control}
                                render={({ field }) => (
                                    <InputNumber
                                        status={!!errors.amount ? 'error' : ''}
                                        className="w-full"
                                        {...field}
                                        type="number"
                                        size="large"
                                    />
                                )}
                            />
                            {errors.amount && <p className="x-error">{errors.amount.message}</p>}
                        </div>
                        <div className="w-full">
                            <FieldTitle name="プラン名" required />
                            <Controller
                                name="name"
                                {...register('name')}
                                control={control}
                                render={({ field }) => (
                                    <Select
                                        placeholder="タイプ選択してください"
                                        status={!!errors.name ? 'error' : ''}
                                        {...field}
                                        className="w-full"
                                        size="large"
                                    >
                                        {Object.entries(PLAN_TYPES).map(([key, value]) => (
                                            <Option key={key} value={value}>
                                                {getPlanName(value)}
                                            </Option>
                                        ))}
                                    </Select>
                                )}
                            />
                            {errors.name && <p className="x-error">{errors.name.message}</p>}
                        </div>
                    </div>
                    <div className="flex gap-5">
                        <div className="w-full">
                            <FieldTitle name="間隔" required />
                            <Controller
                                name="interval"
                                {...register('interval')}
                                control={control}
                                render={({ field }) => (
                                    <Select
                                        placeholder="タイプ選択してください"
                                        status={!!errors.interval ? 'error' : ''}
                                        {...field}
                                        className="w-full"
                                        size="large"
                                    >
                                        {Object.entries(TIME_INTERVAL_TYPES).map(([key, value]) => (
                                            <Option key={key} value={value}>
                                                {getTimeLabel(value)}
                                            </Option>
                                        ))}
                                    </Select>
                                )}
                            />
                            {errors.interval && <p className="x-error">{errors.interval.message}</p>}
                        </div>
                        <div className="w-full">
                            <FieldTitle name="間隔カウント" />
                            <Controller
                                name="intervalCount"
                                {...register('intervalCount')}
                                control={control}
                                render={({ field }) => (
                                    <InputNumber
                                        status={!!errors.intervalCount ? 'error' : ''}
                                        className="w-full"
                                        {...field}
                                        type="number"
                                        size="large"
                                    />
                                )}
                            />
                            {errors.intervalCount && <p className="x-error">{errors.intervalCount.message}</p>}
                        </div>
                    </div>

                    <div className="flex gap-5">
                        <div className="w-full">
                            <FieldTitle name="割引" />
                            <Controller
                                name="discount"
                                {...register('discount')}
                                control={control}
                                render={({ field }) => (
                                    <InputNumber
                                        status={!!errors.discount ? 'error' : ''}
                                        className="w-full"
                                        {...field}
                                        type="number"
                                        size="large"
                                    />
                                )}
                            />
                            {errors.discount && <p className="x-error">{errors.discount.message}</p>}
                        </div>
                        <div className="w-full">
                            <FieldTitle name="priceId" required />
                            <Controller
                                name="priceId"
                                {...register('priceId')}
                                control={control}
                                render={({ field }) => (
                                    <Input
                                        placeholder=""
                                        status={!!errors.priceId ? 'error' : ''}
                                        {...field}
                                        size="large"
                                    />
                                )}
                            />
                            {errors.priceId && <p className="x-error">{errors.priceId.message}</p>}
                        </div>
                    </div>
                    <div className="flex gap-5">
                        <div className="w-full">
                            <FieldTitle name="時間期限" required />
                            <Controller
                                name="type"
                                {...register('type')}
                                control={control}
                                render={({ field }) => (
                                    <Select
                                        placeholder="タイプ選択してください"
                                        status={!!errors.interval ? 'error' : ''}
                                        {...field}
                                        className="w-full"
                                        size="large"
                                    >
                                        {Object.entries(TIME_INTERVAL_TYPES).map(([key, value]) => (
                                            <Option key={key} value={value}>
                                                {getTimeLabelV2(value)}
                                            </Option>
                                        ))}
                                    </Select>
                                )}
                            />
                            {errors.type && <p className="x-error">{errors.type.message}</p>}
                        </div>
                        <div className="w-full">
                            <FieldTitle name="順番" />
                            <Controller
                                name="type"
                                {...register('index')}
                                control={control}
                                render={({ field }) => (
                                    <InputNumber
                                        status={!!errors.index ? 'error' : ''}
                                        className="w-full"
                                        {...field}
                                        type="number"
                                        size="large"
                                    />
                                )}
                            />
                            {errors.index && <p className="x-error">{errors.index.message}</p>}
                        </div>
                    </div>
                    <div className="flex gap-5">
                        <div className="w-full">
                            <FieldTitle name="説明" required />
                            <Controller
                                name="description"
                                control={control}
                                render={({ field }) => (
                                    <Input.TextArea
                                        rows={2}
                                        placeholder="説明"
                                        status={!!errors.description ? 'error' : ''}
                                        {...field}
                                        size="large"
                                    />
                                )}
                            />
                            {errors.description && <p className="x-error">{errors.description.message}</p>}
                        </div>
                    </div>
                </div>
                <div className="m-0">
                    <FieldTitle name="利点" required />
                    <div className="flex flex-wrap -mx-5">
                        {inputFields.map((input, index) => (
                            <div className="w-1/2 px-5 mt-4" key={index}>
                                <Controller
                                    name={`benefits`}
                                    control={control}
                                    render={({ field }) => (
                                        <div className="relative">
                                            <Input
                                                placeholder={`Input ${index + 1}`}
                                                {...field}
                                                size="large"
                                                value={inputValues[index] || ''}
                                                onChange={(e) => handleInputChange(index, e.target.value)}
                                            />
                                            <div
                                                className="absolute right-0 cursor-pointer top-0 bg-[gray] px-[5px] py-[4px] rounded-r-lg hover:bg-[#434343] hover:shadow-lg hover:border hover:border-gray-400 transition duration-300 ease-in-out"
                                                onClick={() => handleRemoveField(index)}
                                            >
                                                <CiCircleRemove className="text-[22px] text-[white] mt-[4px]" />
                                            </div>
                                        </div>
                                    )}
                                />
                            </div>
                        ))}
                        <Button type="dashed" onClick={handleAddInput} className="w-[150px] mt-4 ml-10">
                            追加
                        </Button>
                    </div>
                </div>
            </form>
        </Modal>
    );
};

export default PlanModal;
