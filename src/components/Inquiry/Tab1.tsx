import { zodResolver } from '@hookform/resolvers/zod';
import { memo } from 'react';
import { z } from 'zod';
import { Button, Input, Select } from 'antd';
import { Controller, useForm } from 'react-hook-form';
import { InquiryForm } from '@src/types/types';
import { TAB_KEYS } from '@src/constants/tabs';
import { trimFieldOnBlur } from '@src/utils/form';
import ErrorMessage from '../Common/Partials/ErrorMessage';
import { INQUIRY_TYPES } from '@src/constants/inquiry';
import { userAtomWithStorage } from '@src/store/atom/user.atom';
import { useAtom } from 'jotai';
const { TextArea } = Input;

const schema = z.object({
    type: z.string().nonempty('問い合わせ種別を選択してください'),
    reasons: z.string().min(1, '問い合わせ内容が必要です').max(1000, '1000文字以下で入力してください'),
    familyName: z
        .string()
        .min(1, '姓を入力してください')
        .regex(/^(?!.*[!\"#$%&'()*+.,/:;<=>?@[\\\]^_`{|}~]).*$/, '不正な値が含まれています'),
    givenName: z
        .string()
        .min(1, '名を入力してください')
        .regex(/^(?!.*[!\"#$%&'()*+.,/:;<=>?@[\\\]^_`{|}~]).*$/, '不正な値が含まれています'),
    email: z
        .string()
        .min(1, 'メールアドレスを入力してください')
        .nonempty('メールアドレスを入力してください')
        .regex(
            /(?:[a-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*|"(?:[\x01-\x08\x0b\x0c\x0e-\x1f\x21\x23-\x5b\x5d-\x7f]|\\[\x01-\x09\x0b\x0c\x0e-\x7f])*")@(?:(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]*[a-z0-9])?|\[(?:(?:(2(5[0-5]|[0-4][0-9])|1[0-9][0-9]|[1-9]?[0-9]))\.){3}(?:(2(5[0-5]|[0-4][0-9])|1[0-9][0-9]|[1-9]?[0-9])|[a-z0-9-]*[a-z0-9]:(?:[\x01-\x08\x0b\x0c\x0e-\x1f\x21-\x5a\x53-\x7f]|\\[\x01-\x09\x0b\x0c\x0e-\x7f])+)\])/,
            'メールアドレスの形式が正しくありません'
        ),
});

interface Props {
    inquiry: InquiryForm;
    onChangeInquiry: (value: InquiryForm) => void;
    onChangeTab: (value: number) => void;
}

const Tab1 = ({ inquiry, onChangeInquiry, onChangeTab }: Props) => {
    const [userInfo] = useAtom<any>(userAtomWithStorage);
    const {
        control,
        register,
        watch,
        handleSubmit,
        formState: { errors },
        trigger,
    } = useForm<InquiryForm>({
        resolver: zodResolver(schema),
        defaultValues: {
            type: inquiry.type,
            reasons: inquiry.reasons,
            familyName: inquiry.familyName ?? '',
            givenName: inquiry.givenName ?? '',
            email: inquiry.email ?? userInfo?.email ?? '',
        },
    });

    const onSubmit = async (formData: InquiryForm) => {
        onChangeInquiry(formData);
        onChangeTab(TAB_KEYS.TAB_1);
    };

    return (
        <div className="max-w-[calc(100%-40px)] w-[530px] mx-auto flex flex-col justify-between">
            <form onSubmit={handleSubmit(onSubmit)}>
                <div className="flex flex-col gap-y-5">
                    <div className="flex flex-col w-full">
                        <span className="text-[13px] text-[#1F4199] font-bold mb-[6px]">お名前</span>
                        <div className="flex flex-col gap-y-[20px]">
                            <div className="flex">
                                <div className="flex flex-col gap-[5px] pr-[10px]">
                                    <span className="text-[11px] text-[#1F4199] font-bold">姓</span>
                                    <Controller
                                        {...register('familyName')}
                                        control={control}
                                        render={({ field }) => (
                                            <Input
                                                {...field}
                                                status={!!errors?.familyName?.message ? 'error' : ''}
                                                placeholder="姓を入力してください"
                                                size="large"
                                                className="w-full"
                                                onBlur={(e) => {
                                                    trimFieldOnBlur(e);
                                                    trigger('familyName');
                                                }}
                                            />
                                        )}
                                    />
                                    {errors?.familyName?.message && <ErrorMessage text={errors?.familyName?.message} />}
                                </div>
                                <div className="flex flex-col gap-[5px] pl-[10px]">
                                    <span className="text-[11px] text-[#1F4199] font-bold">名</span>
                                    <Controller
                                        {...register('givenName')}
                                        control={control}
                                        render={({ field }) => (
                                            <Input
                                                {...field}
                                                placeholder="名を入力してください"
                                                status={!!errors?.givenName?.message ? 'error' : ''}
                                                className="w-full"
                                                size="large"
                                                onBlur={(e) => {
                                                    trimFieldOnBlur(e);
                                                    trigger('givenName');
                                                }}
                                            />
                                        )}
                                    />
                                    {errors?.givenName?.message && <ErrorMessage text={errors?.givenName?.message} />}
                                </div>
                            </div>

                            <div className="flex flex-col gap-[10px]">
                                <span className="text-[13px] text-[#1F4199] font-bold">メールアドレス</span>
                                <Controller
                                    {...register('email')}
                                    control={control}
                                    render={({ field }) => (
                                        <Input
                                            {...field}
                                            placeholder="メールアドレスを入力してください"
                                            status={!!errors?.email?.message ? 'error' : ''}
                                            size="large"
                                            onBlur={(e) => {
                                                trimFieldOnBlur(e);
                                                trigger('email');
                                            }}
                                        />
                                    )}
                                />
                                {errors?.email?.message && <ErrorMessage text={errors?.email?.message} />}
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-col gap-[5px]">
                        <span className="text-[#1F4199] text-[12px] font-bold">問い合わせ種別</span>
                        <Controller
                            {...register('type')}
                            control={control}
                            render={({ field }) => (
                                <Select
                                    {...field}
                                    status={!!errors?.type?.message ? 'error' : ''}
                                    size="large"
                                    options={INQUIRY_TYPES}
                                    placeholder="タイプを選択してください"
                                ></Select>
                            )}
                        />

                        {errors?.type?.message && <ErrorMessage text={errors.type.message} />}
                    </div>

                    <div className="flex flex-col gap-[10px]">
                        <span className="text-[#1F4199] text-[12px] font-bold">問い合わせ内容</span>

                        <div className="flex flex-col gap-[5px]">
                            <Controller
                                {...register('reasons')}
                                control={control}
                                render={({ field }) => (
                                    <TextArea
                                        {...field}
                                        placeholder="問い合わせの内容を詳しくご記入ください。"
                                        status={!!errors?.reasons?.message ? 'error' : ''}
                                        rows={6}
                                        onBlur={(e) => {
                                            //@ts-ignore
                                            trimFieldOnBlur(e);
                                            trigger('reasons');
                                        }}
                                    />
                                )}
                            />

                            <div className="flex justify-start">
                                {errors?.reasons?.message && <ErrorMessage text={errors.reasons.message} />}
                            </div>
                            <div className="flex justify-end">
                                <span className="text-[#212123] text-[11px]">
                                    {watch('reasons') ? watch('reasons').length : 0}/1000
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Confirm button */}
                <div className="flex justify-center">
                    <Button type="primary" htmlType="submit">
                        確認する
                    </Button>
                </div>
            </form>
        </div>
    );
};

export default memo(Tab1);
