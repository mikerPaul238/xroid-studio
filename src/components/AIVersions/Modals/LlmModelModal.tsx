import { zodResolver } from '@hookform/resolvers/zod';
import LlmModelsApi from '@src/common/commonApis/llmModelsApi';
import FieldTitle from '@src/components/Common/Form/FieldTitle';
import { CURRENCY_DEFAULT, getModelLabel, LLM_MODELS, UNIT_PRICE_DEFAULT } from '@src/constants/llmModels';
import { LlmModel } from '@src/types/types';
import { Input, InputNumber, Modal, Select, DatePicker } from 'antd';
import React, { useEffect, useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { z } from 'zod';
import { Switch } from 'antd';
import { TActionType } from '..';
import dayjs from 'dayjs';
const { Option } = Select;

type LlmModelModalProps = {
    open: boolean;
    onClose: () => void;
    value: LlmModel | null;
    onRefresh: () => void;
    action: TActionType;
    models: LlmModel[];
};

const schema = z
    .object({
        service_type: z.enum(Object.values(LLM_MODELS) as [string, ...string[]], {
            message: 'タイプを入力してください',
        }),
        name: z.string().min(1, { message: 'モデルを入力してください' }),
        model: z.string().min(1, { message: 'バージョン一を入力してください' }),
        context: z.string().optional().nullable(),
        index: z.number().optional().default(0),
        inputPrice: z
            .number()
            .refine((value) => !isNaN(value) && Number.isFinite(value), {
                message: '数字で入力してください',
            })
            .default(0),
        outputPrice: z
            .number({ message: '数字で入力してください' })
            .refine((value) => !isNaN(value) && Number.isFinite(value), {
                message: '数字で入力してください',
            })
            .default(0),
        isDeleted: z.boolean(),
        isDefault: z.boolean(),
        targetId: z.string().optional().nullable(),
        expired: z.string().optional().nullable(),
        currency: z.string().min(1, { message: '通貨を入力してください' }),
        unitPrice: z.string().min(1, { message: '単価を入力してください' }),
    })
    .refine(
        (value) => {
            const isValid = value.service_type.trim() !== '';
            if (isValid) {
                return true;
            }
            return false;
        },
        {
            message: 'タイプを選択してください',
            path: ['service_type'],
        }
    )
    .refine(
        (value) => {
            const isValid = value.name.trim() !== '';
            if (isValid) {
                return true;
            }
            return false;
        },
        {
            message: 'モデルを入力してください',
            path: ['name'],
        }
    )
    .refine(
        (value) => {
            const isValid = value.model.trim() !== '';
            if (isValid) {
                return true;
            }
            return false;
        },
        {
            message: 'バージョン一を入力してください',
            path: ['model'],
        }
    )
    .refine(
        (value) => {
            if (!!value?.expired && !value.targetId) {
                return false;
            }
            return true;
        },
        {
            message: 'バージョン選択してください',
            path: ['targetId'],
        }
    )
    .refine(
        (value) => {
            const isValid = value.currency.trim() !== '';
            if (isValid) {
                return true;
            }
            return false;
        },
        {
            message: '通貨を入力してください',
            path: ['currency'],
        }
    )
    .refine(
        (value) => {
            const isValid = value.unitPrice.trim() !== '';
            if (isValid) {
                return true;
            }
            return false;
        },
        {
            message: '単価を入力してください',
            path: ['unitPrice'],
        }
    );

const LlmModelModal: React.FC<LlmModelModalProps> = ({ open, onClose, value, action, onRefresh, models }) => {
    const [confirmLoading, setConfirmLoading] = useState<boolean>(false);
    const {
        setValue,
        register,
        control,
        handleSubmit,
        reset,
        watch,
        getValues,
        formState: { errors },
    } = useForm({
        resolver: zodResolver(schema),
        defaultValues: {
            name: value?.name || '',
            model: value?.name || '',
            context: value?.context || '',
            service_type: value?.service_type || '',
            index: Number(value?.index) || 0,
            inputPrice: String(value?.inputPrice) || 0,
            outputPrice: String(value?.outputPrice) || 0,
            isDeleted: !!value?.isDeleted || false,
            isDefault: !!value?.isDefault || false,
            targetId: value?.targetId || null,
            expired: value?.expired || '',
            currency: value?.currency || CURRENCY_DEFAULT,
            unitPrice: value?.unitPrice || UNIT_PRICE_DEFAULT,
        },
    });
    const title = useMemo(() => {
        switch (action) {
            case 'edit':
                return 'バージョン一の編集';
            case 'create':
                return 'バージョン一の追加';
            case 'copy':
                return 'バージョン一のコピー';
            default:
                return 'バージョン一';
        }
    }, [action]);

    const onFormSubmit = async (data) => {
        const { index = 0, inputPrice = 0, outputPrice = 0 } = data;
        data.index = Number(index);
        data.inputPrice = Number(inputPrice);
        data.outputPrice = Number(outputPrice);
        setConfirmLoading(true);
        switch (action) {
            case 'create':
            case 'copy':
                await LlmModelsApi.create(data)
                    .then(() => {
                        onRefresh();
                        toast.success('作成しました');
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
                await LlmModelsApi.update(data, value?.id)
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

    const options = useMemo(() => {
        return models
            .filter((item) => !item.isDeleted && item.id !== value?.id)
            .map((item) => ({
                value: item.id,
                label: item.model,
            }));
    }, [models, value]);

    useEffect(() => {
        if (open) {
            reset({
                name: value?.name ? `${value?.name}${action === 'copy' ? 'コピー' : ''}` : '',
                model: value?.model || '',
                context: value?.context || '',
                service_type: value?.service_type || null,
                index: Number(value?.index) || 0,
                inputPrice: Number(value?.inputPrice) || 0,
                outputPrice: Number(value?.outputPrice) || 0,
                isDeleted: Boolean(value?.isDeleted) || false,
                isDefault: Boolean(value?.isDefault) || false,
                targetId: value?.targetId || null,
                expired: value?.expired || '',
                currency: value?.currency || CURRENCY_DEFAULT,
                unitPrice: value?.unitPrice || UNIT_PRICE_DEFAULT,
            });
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
        >
            <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-4">
                <div className="flex gap-10">
                    <div className="w-full">
                        <FieldTitle name="モデル" required />
                        <Controller
                            name="name"
                            {...register('name')}
                            control={control}
                            render={({ field }) => (
                                <Input
                                    placeholder="入力してください"
                                    status={!!errors.name ? 'error' : ''}
                                    {...field}
                                    size="large"
                                />
                            )}
                        />
                        {errors.name && <p className="x-error">{errors.name.message}</p>}
                    </div>
                    <div className="w-full">
                        <FieldTitle name="タイプ" required />
                        <Controller
                            name="service_type"
                            {...register('service_type')}
                            control={control}
                            render={({ field }) => (
                                <Select
                                    placeholder="タイプ選択してください"
                                    status={!!errors.service_type ? 'error' : ''}
                                    {...field}
                                    className="w-full"
                                    size="large"
                                >
                                    {Object.entries(LLM_MODELS).map(([key, value]) => (
                                        <Option key={key} value={value}>
                                            {getModelLabel(value)}
                                        </Option>
                                    ))}
                                </Select>
                            )}
                        />
                        {errors.service_type && <p className="x-error">{errors.service_type.message}</p>}
                    </div>
                </div>
                <div className="flex gap-10">
                    <div className="w-full">
                        <FieldTitle name="バージョン一" required />
                        <Controller
                            name="model"
                            {...register('model')}
                            control={control}
                            render={({ field }) => (
                                <Input
                                    placeholder="入力してください"
                                    status={!!errors.model ? 'error' : ''}
                                    {...field}
                                    size="large"
                                />
                            )}
                        />
                        {errors.model && <p className="x-error">{errors.model.message}</p>}
                    </div>
                    <div className="w-full">
                        <FieldTitle name="コンテクスト" />
                        <Controller
                            name="context"
                            {...register('context')}
                            control={control}
                            render={({ field }) => (
                                <Input
                                    placeholder="入力してください"
                                    status={!!errors.context ? 'error' : ''}
                                    {...field}
                                    size="large"
                                />
                            )}
                        />
                        {errors.context && <p className="x-error">{errors.context.message}</p>}
                    </div>
                </div>
                <div className="flex gap-10">
                    <div className="w-full">
                        <FieldTitle name="入力価格" />
                        <Controller
                            name="inputPrice"
                            {...register('inputPrice')}
                            control={control}
                            render={({ field }) => (
                                <InputNumber
                                    status={!!errors.inputPrice ? 'error' : ''}
                                    className="w-full"
                                    {...field}
                                    type="number"
                                    size="large"
                                />
                            )}
                        />
                        {errors.inputPrice && <p className="x-error">{errors.inputPrice.message}</p>}
                    </div>
                    <div className="w-full">
                        <FieldTitle name="出力価格" />
                        <Controller
                            name="outputPrice"
                            {...register('outputPrice')}
                            control={control}
                            render={({ field }) => (
                                <InputNumber
                                    status={!!errors.outputPrice ? 'error' : ''}
                                    className="w-full"
                                    {...field}
                                    type="number"
                                    size="large"
                                />
                            )}
                        />
                        {errors.outputPrice && <p className="x-error">{errors.outputPrice.message}</p>}
                    </div>
                </div>
                <div className="flex gap-10">
                    <div className="w-full">
                        <FieldTitle name="通貨" required />
                        <Controller
                            name="currency"
                            {...register('currency')}
                            control={control}
                            render={({ field }) => (
                                <Input
                                    placeholder="入力してください"
                                    status={!!errors.currency ? 'error' : ''}
                                    {...field}
                                    size="large"
                                />
                            )}
                        />
                        {errors.currency && <p className="x-error">{errors.currency.message}</p>}
                    </div>
                    <div className="w-full">
                        <FieldTitle name="単価" required />
                        <Controller
                            name="unitPrice"
                            {...register('unitPrice')}
                            control={control}
                            render={({ field }) => (
                                <Input
                                    placeholder="入力してください"
                                    status={!!errors.unitPrice ? 'error' : ''}
                                    {...field}
                                    size="large"
                                />
                            )}
                        />
                        {errors.unitPrice && <p className="x-error">{errors.unitPrice.message}</p>}
                    </div>
                </div>
                <div className="flex gap-10">
                    <div className="w-full">
                        <FieldTitle name="順番" />
                        <Controller
                            name="index"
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
                        {errors.index && <p className="x-error text-xs mt-1">{errors.index.message}</p>}
                    </div>
                    <div className="w-full flex mt-2 gap-2">
                        <div className="w-full">
                            <FieldTitle name="ステータス" />
                            <Switch
                                checkedChildren="公開"
                                unCheckedChildren="非公開"
                                defaultChecked={!watch('isDeleted')}
                                onChange={(value) => setValue('isDeleted', !value)}
                            />
                        </div>
                        <div className="w-full">
                            <FieldTitle name="デフォルト" />
                            <Switch
                                checkedChildren="はい"
                                unCheckedChildren="いいえ"
                                defaultChecked={watch('isDefault')}
                                onChange={(value) => setValue('isDefault', value)}
                            />
                        </div>
                    </div>
                </div>
                <div className="flex gap-10">
                    <div className="w-full">
                        <FieldTitle name="変更するバージョン" required={!!watch('expired')} />
                        <Controller
                            name="targetId"
                            {...register('targetId')}
                            control={control}
                            render={({ field }) => (
                                <Select
                                    status={!!errors.targetId ? 'error' : ''}
                                    value={getValues('targetId')}
                                    placeholder="選択してください"
                                    size="large"
                                    className="w-[220px]"
                                    options={options}
                                    allowClear
                                    onChange={(value) => setValue('targetId', value ?? null)}
                                    onClear={() => setValue('targetId', null)}
                                />
                            )}
                        />

                        {errors.targetId && <p className="x-error">{errors.targetId.message}</p>}
                    </div>
                    <div className="w-full">
                        <FieldTitle name="自動変更日付" />
                        <Controller
                            name="expired"
                            {...register('expired')}
                            control={control}
                            render={({ field }) => (
                                <DatePicker
                                    value={getValues('expired') ? dayjs(getValues('expired'), 'YYYY-MM-DD') : undefined}
                                    onChange={(value) => {
                                        if (value) {
                                            setValue('expired', dayjs(value).format('YYYY-MM-DD'));
                                        } else {
                                            setValue('expired', null);
                                        }
                                    }}
                                    className="w-full"
                                    size="large"
                                    status={!!errors.expired ? 'error' : ''}
                                    format="YYYY-MM-DD"
                                />
                            )}
                        />
                        {errors.expired && <p className="x-error">{errors.expired.message}</p>}
                    </div>
                </div>
            </form>
        </Modal>
    );
};

export default LlmModelModal;
