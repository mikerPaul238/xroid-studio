import * as React from 'react';
import { ReactNode, useState } from 'react';
import BlankLayout from '@src/components/Layout/BlankLayout';
import { registerEmailAsync } from '@src/auth/api';
import showAxiosError from '@src/common/showAxiosError';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { isHalfWidth } from '@src/utils/validate/index';
import { useForm } from 'react-hook-form';
import { NextSeo } from 'next-seo';
import AuthLayout from '@src/components/Auth/AuthLayout';
import { CssTextField } from '@src/components/custom/CssTextField';
import Link from 'next/link';
import { LoadingButton } from '@mui/lab';
import classNames from 'classnames';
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
export default function Register() {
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
        try {
            const res: any = await registerEmailAsync(
                email,
                `${process.env.NEXT_PUBLIC_ROIDEMIA_URL}/register/account?email=${encodeURIComponent(email)}`
            );

            if (res.status === 210 && res.data.message === 'Email Already Exists: mails') {
                setError('email', { type: 'manual', message: 'このアカウントが既に存在しています。' });
            } else {
                setDisabled(true);
            }
        } catch (err) {
            showAxiosError(err);
            if (err && err.response && err.response.data && err.response.data.message) {
                if (err.response.data.message === 'User is already confirmed.') {
                    setError('email', { type: 'manual', message: err.response.data.message });
                } else if (err.response.data.message === 'Attempt limit exceeded, please try after some time.') {
                    setError('email', {
                        type: 'manual',
                        message:
                            'しばらく経ってから、もう一度メールアドレスを入力してください。\n' +
                            '※短時間に複数回同じメールアドレスが入力されると、セキュリティ上エラーが発生します。',
                    });
                }
            } else {
                setError('email', { type: 'manual', message: err });
            }
        } finally {
            setLoading(false);
        }
    };

    const onEmailInputKeyDown = (event) => {
        if (event.key === 'Enter') {
            onSubmit(event.target.value);
        } else {
        }
    };

    return (
        <>
            <NextSeo title="アカウント新規作成" />
            <AuthLayout title="メールアドレス登録">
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
                    <div className="mt-2 ml-3 text-xs text-green-600">
                        上記のメールアドレスに登録情報入力フォームを送信しました。
                    </div>
                )}

                <div className="mt-3 text-center">
                    <LoadingButton
                        disabled={disabled}
                        loading={loading}
                        onClick={handleSubmit(onSubmit)}
                        className={classNames('text-white font-bold w-[200px] mb-3', {
                            'bg-[#1877F2]': !loading && !disabled,
                            'bg-gray': loading || disabled,
                        })}
                        variant="contained"
                    >
                        登録フォーム送信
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

Register.getLayout = (page: ReactNode) => <BlankLayout>{page}</BlankLayout>;
