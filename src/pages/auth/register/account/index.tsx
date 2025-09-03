import { zodResolver } from '@hookform/resolvers/zod';
import { Checkbox, FormControlLabel } from '@mui/material';
import { registerAccount } from '@src/auth/api';
import AuthLayout from '@src/components/Auth/AuthLayout';
import BlankLayout from '@src/components/Layout/BlankLayout';
import cn from '@src/utils/other/cn';
import { Button, Input } from 'antd';
import { NextSeo } from 'next-seo';
import { useRouter, useSearchParams } from 'next/navigation';
import { ReactNode, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { z } from 'zod';

const schema = z
    .object({
        firstName: z.string().min(1, '必ず入力してください').max(30, { message: '30字以内で入力してください。' }),
        lastName: z.string().min(1, '必ず入力してください').max(30, { message: '30字以内で入力してください。' }),
        password: z.string().min(8, '8文字以上で入力してください'),
        confirmPassword: z.string().min(8, '8文字以上で入力してください'),
    })
    .refine(
        (value) => {
            const isValid = value.firstName.trim() !== '';
            if (isValid) {
                return true;
            }
            return false;
        },
        {
            message: '必ず入力してください',
            path: ['firstName'],
        }
    )
    .refine(
        (value) => {
            const isValid = value.lastName.trim() !== '';
            if (isValid) {
                return true;
            }
            return false;
        },
        {
            message: '必ず入力してください',
            path: ['lastName'],
        }
    )
    .superRefine(({ confirmPassword, password }, ctx) => {
        if (confirmPassword !== password) {
            ctx.addIssue({
                code: 'custom',
                message: 'パスワードが一致しません',
                path: ['confirmPassword'],
            });
        }
    });

interface FormValues {
    firstName: string;
    lastName: string;
    password: string;
    confirmPassword: string;
}

export default function RegisterAccount() {
    const router = useRouter();
    const [isSubscribedToNews, setIsSubscribedToNews] = useState<boolean>(false);

    const searchParams = useSearchParams();

    const email = searchParams.get('email');
    const code = searchParams.get('o');

    const {
        handleSubmit,
        formState: { errors },
        watch,
        setValue,
        getValues,
    } = useForm<FormValues>({
        resolver: zodResolver(schema),
        defaultValues: {
            firstName: '',
            lastName: '',
            password: '',
            confirmPassword: '',
        },
    });

    const { confirmPassword, firstName, lastName, password } = watch();

    const onSubmit = async () => {
        const { firstName, lastName, password } = getValues();

        await registerAccount({
            code,
            email,
            firstName,
            lastName,
            password,
        });

        toast.success('アカウントが作成されました');

        router.push('/auth/login');
    };

    return (
        <>
            <NextSeo title="新規登録" />
            <AuthLayout title="新規登録">
                <div className="flex items-center justify-center">
                    <div className="flex flex-col gap-y-4">
                        <div className="grid grid-cols-2 gap-x-4 gap-y-4">
                            <div className="flex flex-col col-span-1 gap-y-[2px]">
                                <label
                                    htmlFor="firstName"
                                    className={cn('text-[13px] text-black/40', {
                                        'text-error': errors.firstName,
                                    })}
                                >
                                    姓
                                </label>
                                <Input
                                    size="large"
                                    className={cn('bg-transparent')}
                                    status={!!errors.firstName ? 'error' : ''}
                                    id="firstName"
                                    value={firstName}
                                    onChange={(e) => setValue('firstName', e.target.value)}
                                />
                                {errors.firstName && (
                                    <span className="text-[11px] text-error">{errors.firstName.message}</span>
                                )}
                            </div>
                            <div className="flex flex-col col-span-1 gap-y-[2px]">
                                <label
                                    htmlFor="lastName"
                                    className={cn('text-[13px] text-black/40', {
                                        'text-error': errors.lastName,
                                    })}
                                >
                                    名
                                </label>
                                <Input
                                    size="large"
                                    className={cn('bg-transparent')}
                                    status={!!errors.lastName ? 'error' : ''}
                                    id="lastName"
                                    value={lastName}
                                    onChange={(e) => setValue('lastName', e.target.value)}
                                />

                                {errors.lastName && (
                                    <span className="text-[11px] text-error">{errors.lastName.message}</span>
                                )}
                            </div>

                            <div className="flex flex-col col-span-2 gap-y-[2px]">
                                <label
                                    htmlFor="password"
                                    className={cn('text-[13px] text-black/40', {
                                        'text-error': errors.password,
                                    })}
                                >
                                    パスワードを入力してください
                                </label>
                                <Input.Password
                                    size="large"
                                    id="password"
                                    value={password}
                                    onChange={(e) => setValue('password', e.target.value)}
                                    className={cn('bg-transparent')}
                                    status={!!errors.password ? 'error' : ''}
                                />

                                {errors.password && (
                                    <span className="text-[11px] text-error">{errors.password.message}</span>
                                )}
                            </div>

                            <div className="flex flex-col col-span-2 gap-y-[2px]">
                                <label
                                    htmlFor="confirmPassword"
                                    className={cn('text-[13px] text-black/40', {
                                        'text-error': errors.confirmPassword,
                                    })}
                                >
                                    確認のため再度入力
                                </label>
                                <Input.Password
                                    size="large"
                                    id="confirmPassword"
                                    value={confirmPassword}
                                    onChange={(e) => setValue('confirmPassword', e.target.value)}
                                    className={cn('bg-transparent')}
                                    status={!!errors.confirmPassword ? 'error' : ''}
                                />
                                {errors.confirmPassword && (
                                    <span className="text-[11px] text-error">{errors.confirmPassword.message}</span>
                                )}
                            </div>
                        </div>

                        <FormControlLabel
                            control={
                                <Checkbox
                                    value={isSubscribedToNews}
                                    onChange={(_, checked) => setIsSubscribedToNews(checked)}
                                />
                            }
                            label="利用規約とプライバシーポリシーの同意"
                        />

                        <div className="flex justify-center gap-x-5">
                            <Button
                                disabled={!isSubscribedToNews}
                                size="large"
                                onClick={handleSubmit(onSubmit)}
                                type="primary"
                            >
                                登録する
                            </Button>
                        </div>
                    </div>
                </div>
            </AuthLayout>
        </>
    );
}

RegisterAccount.getLayout = (page: ReactNode) => <BlankLayout>{page}</BlankLayout>;
