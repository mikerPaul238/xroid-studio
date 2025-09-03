import { zodResolver } from '@hookform/resolvers/zod';
import StudioApi from '@src/common/commonApis/studioApi';
import FieldTitle from '@src/components/Common/Form/FieldTitle';
import { PLAN_TYPES } from '@src/constants/plan';
import { Studio } from '@src/types/types';
import { getPlanName } from '@src/utils/studio';
import { DatePicker, Input, Modal, Select } from 'antd';
import dayjs from 'dayjs';
import React, { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { z } from 'zod';
const { Option } = Select;

type StudioModalProps = {
    open: boolean;
    onCancel: () => void;
    value: Studio | null;
    onRefresh: () => void;
};

type StudioValues = {
    plan: string;
    organization: string;
    expired: string;
};

const schema = z
    .object({
        plan: z.enum(Object.values(PLAN_TYPES) as [string, ...string[]], { message: 'プランを選択してください' }),
        organization: z.string().optional().nullable(),
        expired: z.string().optional().nullable(),
    })
    .refine(
        (value) => {
            if (value?.plan === PLAN_TYPES.ENTERPRISE && value.organization.trim() == '') {
                return false;
            }
            return true;
        },
        {
            message: '組織を入力してください',
            path: ['organization'],
        }
    );

const StudioModal: React.FC<StudioModalProps> = ({ open, onCancel, value, onRefresh }) => {
    const [confirmLoading, setConfirmLoading] = useState<boolean>(false);
    const {
        setValue,
        getValues,
        register,
        control,
        handleSubmit,
        watch,
        reset,
        formState: { errors },
    } = useForm<StudioValues>({
        resolver: zodResolver(schema),
        defaultValues: {
            plan: value?.plan || '',
            organization: value?.organization || '',
            expired: value?.expired || undefined,
        },
    });

    const onFormSubmit = async (data: StudioValues) => {
        setConfirmLoading(true);
        await StudioApi.update(data as any, value?.id)
            .then(() => {
                onRefresh();
                toast.success('更新しました');
                onCancel();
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
    };

    useEffect(() => {
        reset({
            plan: value?.plan || 'free',
            organization: value?.organization || '',
            expired: value?.expired || undefined,
        });
    }, [value, open]);

    return (
        <Modal
            centered
            open={open}
            title="スタジオ編集"
            onCancel={onCancel}
            onOk={handleSubmit(onFormSubmit)}
            className="w-[400px]"
            okText="保存"
            confirmLoading={confirmLoading}
        >
            <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-4">
                <div>
                    <FieldTitle name="プラン" required />
                    <Controller
                        name="plan"
                        {...register('plan')}
                        control={control}
                        render={({ field }) => (
                            <Select {...field} className="w-full" size="large" status={!!errors.plan ? 'error' : ''}>
                                {Object.entries(PLAN_TYPES).map(([key, value]) => (
                                    <Option key={key} value={value}>
                                        {getPlanName(value)}
                                    </Option>
                                ))}
                            </Select>
                        )}
                    />
                    {errors.plan && <p className="x-error">{errors.plan.message}</p>}
                </div>
                <div>
                    <FieldTitle name="組織" required={watch('plan') === PLAN_TYPES.ENTERPRISE} />
                    <Controller
                        name="organization"
                        {...register('organization')}
                        control={control}
                        render={({ field }) => (
                            <Input
                                {...field}
                                className="w-full"
                                size="large"
                                status={!!errors.organization ? 'error' : ''}
                            />
                        )}
                    />
                    {errors.organization && <p className="x-error">{errors.organization.message}</p>}
                </div>
                <div>
                    <FieldTitle name="有効期限" required={watch('expired') === PLAN_TYPES.ENTERPRISE} />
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
            </form>
        </Modal>
    );
};

export default StudioModal;
