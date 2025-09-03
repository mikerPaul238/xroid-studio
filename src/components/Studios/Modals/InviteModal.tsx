import { zodResolver } from '@hookform/resolvers/zod';
import StudioApi from '@src/common/commonApis/studioApi';
import FieldTitle from '@src/components/Common/Form/FieldTitle';
import { PLAN_TYPES } from '@src/constants/plan';
import { Studio } from '@src/types/types';
import { getPlanName } from '@src/utils/studio';
import { isHalfWidth } from '@src/utils/validate';
import { Input, Modal, Select } from 'antd';
import React, { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { z } from 'zod';
const { Option } = Select;

type InviteModalProps = {
    open: boolean;
    onCancel: () => void;
    value: Studio | null;
    onRefresh: () => void;
};

const schema = z
    .object({
        email: z.string().min(1, '必ずメールアドレスを入力してください').email('有効なメールアドレスではありません'),
        plan: z.enum(Object.values(PLAN_TYPES) as [string, ...string[]], { message: 'プランを選択してください' }),
        organization: z.string().min(1, { message: '組織を入力してください' }),
    })
    .refine(
        (data) => {
            const isValid = data.email.split('').every(isHalfWidth);
            if (isValid) {
                return true;
            }
            return false;
        },
        {
            message: '半角文字で入力してください',
            path: ['email'],
        }
    );

const InviteModal: React.FC<InviteModalProps> = ({ open, onCancel, onRefresh }) => {
    const [confirmLoading, setConfirmLoading] = useState<boolean>(false);
    const {
        setValue,
        register,
        control,
        handleSubmit,
        watch,
        reset,
        formState: { errors },
    } = useForm({
        resolver: zodResolver(schema),
        defaultValues: {
            email: '',
            plan: '',
            organization: '',
        },
    });

    const onFormSubmit = async (data) => {
        setConfirmLoading(true);
        await StudioApi.invite(data)
            .then(() => {
                toast.success('招待されました');
                onCancel();
            })
            .catch((error) => {
                toast.error(error);
            })
            .finally(() => {
                setConfirmLoading(false);
            });
    };
    useEffect(() => {
        reset({
            email: '',
            plan: '',
            organization: '',
        });
    }, [open]);

    return (
        <Modal
            centered
            open={open}
            title="メールアドレスで招待"
            onCancel={onCancel}
            onOk={handleSubmit(onFormSubmit)}
            className="w-[400px]"
            okText="招待"
            confirmLoading={confirmLoading}
        >
            <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-4">
                <div>
                    <FieldTitle name="メールアドレス" required />
                    <Controller
                        name="email"
                        {...register('email')}
                        control={control}
                        render={({ field }) => (
                            <Input {...field} className="w-full" size="large" status={!!errors.email ? 'error' : ''} />
                        )}
                    />
                    {errors.email && <p className="x-error">{errors.email.message}</p>}
                </div>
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
                    <FieldTitle name="組織" required />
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
            </form>
        </Modal>
    );
};

export default InviteModal;
