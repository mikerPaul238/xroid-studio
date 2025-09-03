import { zodResolver } from '@hookform/resolvers/zod';
import FieldTitle from '@src/components/Common/Form/FieldTitle';
import { Package } from '@src/types/types';
import { Input, InputNumber, Modal, Switch } from 'antd';
import React, { useEffect, useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { z } from 'zod';
import { TActionType } from '../PackageTab';
import PackageApi from '@src/common/commonApis/packageApi';

type PackageModalProps = {
    open: boolean;
    onClose: () => void;
    value: Package | null;
    onRefresh: () => void;
    action: TActionType;
    models: Package[];
};

const schema = z
    .object({
        amount: z.number().optional().default(0),
        cube: z.number().optional().default(0),
        cubePlus: z.number().optional().default(0),
        appStoreProduct: z.string().optional(),
        googleStoreProduct: z.string().optional(),
        label: z.string().optional(),
        priceId: z.string().min(1, { message: '必ず入力してください' }),
        productId: z.string().min(1, { message: '必ず入力してください' }),
        isDeleted: z.boolean(),
        isCampaign: z.boolean(),
        isFree: z.boolean(),
    })
    .refine(
        (value) => {
            const isValid = value.priceId.trim() !== '';
            if (isValid) {
                return true;
            }
            return false;
        },
        {
            message: 'p必ず入力してくださいriceId',
            path: ['priceId'],
        }
    )
    .refine(
        (value) => {
            const isValid = value.productId.trim() !== '';
            if (isValid) {
                return true;
            }
            return false;
        },
        {
            message: '必ず入力してください',
            path: ['productId'],
        }
    );

const PackageModal: React.FC<PackageModalProps> = ({ open, onClose, value, action, onRefresh, models }) => {
    const [confirmLoading, setConfirmLoading] = useState<boolean>(false);
    const {
        register,
        control,
        handleSubmit,
        reset,
        watch,
        setValue,
        formState: { errors },
    } = useForm({
        resolver: zodResolver(schema),
        defaultValues: {
            amount: 0,
            appStoreProduct: '',
            cube: 0,
            cubePlus: 0,
            googleStoreProduct: '',
            label: '',
            id: '',
            isDeleted: false,
            isCampaign: value?.isCampaign || false,
            isFree: value?.isFree || false,
            priceId: '',
            productId: '',
        },
    });
    const title = useMemo(() => {
        switch (action) {
            case 'edit':
                return 'パッケージの編集';
            case 'create':
                return 'パッケージの追加';
            default:
                return 'パッケージ';
        }
    }, [action]);

    const onFormSubmit = async (data) => {
        setConfirmLoading(true);
        switch (action) {
            case 'create':
                await PackageApi.create({
                    amount: data.amount,
                    cube: data.cube,
                    cubePlus: data.cubePlus,
                    appStoreProduct: data.appStoreProduct,
                    googleStoreProduct: data.googleStoreProduct,
                    label: data.label,
                    isDeleted: data.isDeleted,
                    isCampaign: data.isCampaign,
                    isFree: data.isFree,
                    stripe: {
                        priceId: data.priceId,
                        productId: data.productId,
                    },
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
                await PackageApi.update(
                    {
                        amount: data.amount,
                        cube: data.cube,
                        cubePlus: data.cubePlus,
                        appStoreProduct: data.appStoreProduct,
                        googleStoreProduct: data.googleStoreProduct,
                        label: data.label,
                        isDeleted: data.isDeleted,
                        isCampaign: data.isCampaign,
                        isFree: data.isFree,
                        stripe: {
                            priceId: data.priceId,
                            productId: data.productId,
                        },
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
                appStoreProduct: value?.appStoreProduct || '',
                googleStoreProduct: value?.googleStoreProduct || '',
                label: value?.label || '',
                priceId: value?.stripe?.priceId || '',
                productId: value?.stripe?.productId || '',
                cube: Number(value?.cube) || 0,
                amount: Number(value?.amount) || 0,
                cubePlus: Number(value?.cubePlus) || 0,
                isDeleted: Boolean(value?.isDeleted) || false,
                isCampaign: value?.isCampaign || false,
                isFree: value?.isFree || false,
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
                        <FieldTitle name="ラベル" />
                        <Controller
                            name="label"
                            {...register('label')}
                            control={control}
                            render={({ field }) => (
                                <Input placeholder="" status={!!errors.label ? 'error' : ''} {...field} size="large" />
                            )}
                        />
                        {errors.label && <p className="x-error">{errors.label.message}</p>}
                    </div>
                </div>

                <div className="flex gap-5">
                    <div className="w-full">
                        <FieldTitle name="キューブ" />
                        <Controller
                            name="cube"
                            {...register('cube')}
                            control={control}
                            render={({ field }) => (
                                <InputNumber
                                    status={!!errors.cube ? 'error' : ''}
                                    className="w-full"
                                    {...field}
                                    type="number"
                                    size="large"
                                />
                            )}
                        />
                        {errors.cube && <p className="x-error">{errors.cube.message}</p>}
                    </div>
                    <div className="w-full">
                        <FieldTitle name="キューブプラス" />
                        <Controller
                            name="cubePlus"
                            {...register('cubePlus')}
                            control={control}
                            render={({ field }) => (
                                <InputNumber
                                    status={!!errors.cubePlus ? 'error' : ''}
                                    className="w-full"
                                    {...field}
                                    type="number"
                                    size="large"
                                />
                            )}
                        />
                        {errors.cubePlus && <p className="x-error">{errors.cubePlus.message}</p>}
                    </div>
                </div>
                <div className="flex gap-5">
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
                    <div className="w-full">
                        <FieldTitle name="productId" required />
                        <Controller
                            name="productId"
                            {...register('productId')}
                            control={control}
                            render={({ field }) => (
                                <Input
                                    placeholder=""
                                    status={!!errors.appStoreProduct ? 'error' : ''}
                                    {...field}
                                    size="large"
                                />
                            )}
                        />
                        {errors.productId && <p className="x-error">{errors.productId.message}</p>}
                    </div>
                </div>
                <div className="flex gap-5">
                    <div className="w-full">
                        <FieldTitle name="App Store製品" />
                        <Controller
                            name="appStoreProduct"
                            {...register('appStoreProduct')}
                            control={control}
                            render={({ field }) => (
                                <Input
                                    placeholder=""
                                    status={!!errors.appStoreProduct ? 'error' : ''}
                                    {...field}
                                    size="large"
                                />
                            )}
                        />
                        {errors.appStoreProduct && <p className="x-error">{errors.appStoreProduct.message}</p>}
                    </div>
                    <div className="w-full">
                        <FieldTitle name="Google Store製品" />
                        <Controller
                            name="googleStoreProduct"
                            {...register('googleStoreProduct')}
                            control={control}
                            render={({ field }) => (
                                <Input
                                    placeholder=""
                                    status={!!errors.appStoreProduct ? 'error' : ''}
                                    {...field}
                                    size="large"
                                />
                            )}
                        />
                        {errors.googleStoreProduct && <p className="x-error">{errors.googleStoreProduct.message}</p>}
                    </div>
                </div>
                <div className="flex gap-5">
                    <div className="w-full">
                        <FieldTitle name="キャンペーン" required />
                        <Switch
                            checkedChildren="はい"
                            unCheckedChildren="いいえ"
                            defaultChecked={watch('isCampaign')}
                            onChange={(value) => setValue('isCampaign', value)}
                        />
                    </div>
                    <div className="w-full">
                        <FieldTitle name="無料" required />
                        <Switch
                            checkedChildren="はい"
                            unCheckedChildren="いいえ"
                            defaultChecked={watch('isFree')}
                            onChange={(value) => setValue('isFree', value)}
                        />
                    </div>
                </div>
            </form>
        </Modal>
    );
};

export default PackageModal;
