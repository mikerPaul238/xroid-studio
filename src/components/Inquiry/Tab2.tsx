'use client';
import InquiryApi from '@src/common/commonApis/inquiryApi';
import { getInquiryType } from '@src/constants/inquiry';
import { TAB_KEYS } from '@src/constants/tabs';
import { InquiryForm } from '@src/types/types';
import { Button } from 'antd';
import { memo, useState } from 'react';
import { toast } from 'react-toastify';

interface Props {
    inquiry: InquiryForm;
    onChangeTab: (value: number) => void;
}

const Tab2 = ({ inquiry, onChangeTab }: Props) => {
    const [isDisable, setIsDisable] = useState<boolean>(false);

    const onSubmit = async () => {
        setIsDisable(true);

        await InquiryApi.create({
            familyName: inquiry.familyName!,
            givenName: inquiry.givenName!,
            email: inquiry.email!,
            type: Number(inquiry.type),
            reasons: inquiry.reasons,
        })
            .then(() => {
                onChangeTab(TAB_KEYS.TAB_2);
            })
            .catch(() => {
                toast.error('システムエラーが発生しました。');
            })
            .finally(() => {
                setIsDisable(false);
            });
    };

    return (
        <div className="max-w-[calc(100%-40px)] w-[530px] mx-auto flex flex-col justify-between">
            <div className="flex flex-col gap-y-[30px]">
                <div className="flex flex-col gap-[10px]">
                    <span className="text-[13px] font-bold text-[#1F4199]">お名前</span>
                    <span className="text-[#212123] text-[13px]">
                        {inquiry?.familyName}
                        {inquiry?.givenName}
                    </span>
                </div>

                <div className="flex flex-col gap-[10px]">
                    <span className="text-[13px] font-bold text-[#1F4199]">メールアドレス</span>
                    <span className="text-[#212123] text-[13px]">{inquiry.email}</span>
                </div>

                <div className="flex flex-col gap-[15px]">
                    <span className="text-[#1F4199] text-[12px] font-bold">問い合わせ種別</span>
                    <span className="text-[#212123] text-[12px]">{getInquiryType(inquiry.type)}</span>
                </div>

                <div className="flex flex-col gap-[15px]">
                    <span className="text-[#1F4199] text-[12px] font-bold">問い合わせ内容</span>
                    {inquiry.reasons && (
                        <span
                            className="text-[#212123] text-[12px]"
                            dangerouslySetInnerHTML={{
                                __html: inquiry.reasons.replaceAll('\n', '<br/>'),
                            }}
                        ></span>
                    )}
                </div>
            </div>

            {/* Confirm button */}
            <div className="flex justify-center gap-5 mt-[20px]">
                <Button onClick={() => onSubmit()} type="primary">
                    {' '}
                    送信する
                </Button>
            </div>
        </div>
    );
};

export default memo(Tab2);
