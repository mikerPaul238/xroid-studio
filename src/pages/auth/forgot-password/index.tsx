import * as React from 'react';
import { ReactNode, useState } from 'react';
import BlankLayout from '@src/components/Layout/BlankLayout';
import axios from 'axios';
import { FORGOT_PASSWORD_URL, MENTOROID_PREFIX } from '@src/auth/urls';
import { NextSeo } from 'next-seo';
import AuthLayout from '@src/components/Auth/AuthLayout';
import { CssTextField } from '@src/components/custom/CssTextField';
import Link from 'next/link';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { isHalfWidth } from '@src/utils/validate/index';
import { useForm } from 'react-hook-form';
import { LoadingButton } from '@mui/lab';
import classNames from 'classnames';
import { AUTH } from '@src/constants/auth';

interface FormValues {
    email: string;
}

const schema = z
    .object({
        email: z
            .string()
            .min(1, '必ずメールアドレスを入力してください。')
            .email('有効なメールアドレスではありません。'),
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
            message: '半角文字で入力してください。',
            path: ['email'],
        }
    );

export default function ForgotPasswordPage() {
    const [disabled, setDisabled] = useState<boolean>(false);
    const [loading, setLoading] = useState<boolean>(false);
    const {
        register,
        handleSubmit,
        formState: { errors },
        setError,
    } = useForm<FormValues>({
        resolver: zodResolver(schema),
    });

    const onSubmit = async (values: FormValues) => {
        const { email } = values;
        setLoading(true);

        await axios
            .post(FORGOT_PASSWORD_URL, {
                email: email,
                redirectUrl: `${process.env.NEXT_PUBLIC_ROIDEMIA_URL}/password-reset`,
                auth: AUTH.xroid,
            })
            .then(() => {
                setDisabled(true);
            })
            .catch((e) => {
                if (e && e?.response?.data?.error_code.toString().includes('email-not-found')) {
                    setError('email', { type: 'manual', message: 'メールアドレスは誤りがあります' });
                } else if (e && e?.response?.data?.error_code.toString().includes('invalid-email')) {
                    setError('email', { type: 'manual', message: 'メールアドレスは誤りがあります' });
                } else if (e && e?.response?.data?.error_code.toString().includes('auth/email-not-found')) {
                    setError('email', { type: 'manual', message: 'メールアドレスは誤りがあります' });
                } else {
                    setError('email', { type: 'manual', message: e });
                }
            })
            .finally(() => {
                setLoading(false);
            });
    };

    const onEmailInputKeyDown = (event) => {
        if (event.key === 'Enter') {
            onSubmit(event.target.value);
        } else {
        }
    };

    return (
        <>
            <NextSeo title="認証メールの送信" />
            <AuthLayout title="パスワード再設定">
                <CssTextField
                    {...register('email')}
                    fullWidth
                    size="small"
                    label="メールアドレス"
                    placeholder="メールアドレスを入力してください"
                    InputLabelProps={{ shrink: true }}
                    inputProps={{ style: { height: 28 } }}
                    autoFocus={true}
                    onKeyDown={onEmailInputKeyDown}
                    error={!!errors.email}
                    helperText={errors.email?.message || null}
                />

                {disabled && (
                    <div className="text-green-600 text-xs ml-3 mt-2">
                        パスワード再設定メールを送りました。ご確認ください。
                    </div>
                )}

                <div className="text-center mt-3">
                    <LoadingButton
                        loading={loading}
                        disabled={disabled}
                        onClick={handleSubmit(onSubmit)}
                        className={classNames('text-white font-bold w-[200px] mb-3', {
                            'bg-[#1877F2]': !loading && !disabled,
                            'bg-gray': loading || disabled,
                        })}
                        variant="contained"
                    >
                        再設定メールを送信
                    </LoadingButton>
                </div>
                <div className="text-center ">
                    <Link href="/auth/login" className="text-[#1976D2] bg-transparent">
                        ログイン画面に戻る
                    </Link>
                </div>
            </AuthLayout>
        </>
    );
}

ForgotPasswordPage.getLayout = (page: ReactNode) => <BlankLayout>{page}</BlankLayout>;
