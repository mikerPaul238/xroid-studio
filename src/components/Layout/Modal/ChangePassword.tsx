import { useState } from 'react';
import { Modal, Input, Button } from 'antd';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'react-toastify';
import FieldTitle from '@src/components/Common/Form/FieldTitle';
import { changePassword } from '@src/auth/api';

type Props = {
    open: boolean;
    onClose: (value: boolean) => void;
};

const schema = z.object({
    oldPassword: z
        .string({ message: 'パスワードを入力してください' })
        .min(1, { message: 'パスワードを入力してください' })
        .max(20, { message: '20文字以上で入力してください' }),

    newPassword: z
        .string({ message: '新しいパスワードを入力してください' })
        .min(1, { message: '新しいパスワードを入力してください' })
        .max(20, { message: '20文字以上で入力してください' }),

    confirmPassword: z
        .string({ message: '新しいパスワードを入力してください' })
        .min(1, { message: '新しいパスワードを入力してください' })
}).superRefine((data, ctx) => {
    if (data.newPassword !== data.confirmPassword) {
        ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: 'パスワードが一致しません',
            path: ['confirmPassword'],
        });
    }
});

export default function ChangePasswordModal({ open, onClose }: Props) {
    const [loading, setLoading] = useState<boolean>(false);

    const {
        control,
        setError,
        handleSubmit,
        formState: { errors },
        reset
    } = useForm({
        resolver: zodResolver(schema),
    });

    const onFormSubmit = async (value) => {
        setLoading(true);
        try {
            await changePassword({
                oldPassword: value.oldPassword,
                newPassword: value.newPassword,
            })
            toast.success('パスワードが変更されました');
            handleClose();
        } catch (error) {
            setError('oldPassword', { type: 'manual', message: error });
        } finally {
            setLoading(false);
        }
    };

    const handleClose = () => {
        reset();
        onClose(false);
    };

    return (
        <Modal
            centered
            open={open}
            title="パスワード変更"
            onCancel={handleClose}
            footer={null}
        >
            <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-4">
                <div className="flex flex-col">
                    <FieldTitle name="現在のパスワード" required />
                    <Controller
                        name="oldPassword"
                        control={control}
                        render={({ field }) => (
                            <Input.Password
                                placeholder="現在のパスワード"
                                status={!!errors.oldPassword ? 'error' : ''}
                                {...field}
                                size="large"
                            />
                        )}
                    />
                    {errors.oldPassword && <p className="x-error">{errors.oldPassword.message as string}</p>}
                </div>

                <div className="flex flex-col">
                    <FieldTitle name="新しいパスワード" required />
                    <Controller
                        name="newPassword"
                        control={control}
                        render={({ field }) => (
                            <Input.Password
                                placeholder="新しいパスワード"
                                status={!!errors.newPassword ? 'error' : ''}
                                {...field}
                                size="large"
                            />
                        )}
                    />
                    {errors.newPassword && <p className="x-error">{errors.newPassword.message as string}</p>}
                </div>

                <div className="flex flex-col">
                    <FieldTitle name="新しいパスワード（確認用）" required />
                    <Controller
                        name="confirmPassword"
                        control={control}
                        render={({ field }) => (
                            <Input.Password
                                placeholder="新しいパスワード（確認用）"
                                status={!!errors.confirmPassword ? 'error' : ''}
                                {...field}
                                size="large"
                            />
                        )}
                    />
                    {errors.confirmPassword && <p className="x-error">{errors.confirmPassword.message as string}</p>}
                </div>
                <div className='flex justify-center'>
                    <Button type="primary" htmlType="submit" loading={loading} className="">
                        変更する
                    </Button>

                </div>

            </form>
        </Modal>
    );
}
