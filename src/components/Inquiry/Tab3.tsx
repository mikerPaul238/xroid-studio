import React, { memo } from 'react';
import { TAB_KEYS } from '@src/constants/tabs';
import { InquiryForm } from '@src/types/types';
import Link from 'next/link';

interface Props {
    onChangeInquiry: (value: InquiryForm) => void;
    onChangeTab: (value: number) => void;
}

const Tab3 = ({ onChangeTab, onChangeInquiry }: Props) => {
    const handleClose = () => {
        onChangeInquiry({
            type: '',
            reasons: '',
        });
        onChangeTab(TAB_KEYS.TAB_0);
    };

    return (
        <div className="max-w-[calc(100%-40px)] w-[530px] mx-auto flex flex-col items-center gap-[30px]">
            <span className="text-black text-[13px] text-center">問い合わせメールを送信しました。</span>
            <div className="text-black text-[13px] text-center">
                問い合わせいただきましてありがとうございます。 <br />
                <span>ご登録のメールアドレス宛に確認メールを</span>
                <span className="inline-block smm:block">お送りしていますのでご確認ください。</span>
            </div>
            <div className="text-black text-[13px] text-center">
                <span>内容を確認次第担当者より折り返し</span>
                <span className="block pc:inline-block">ご連絡させていただきます。</span>
            </div>

            <span className="text-[#C13434] text-[13px] text-center">
                ※ご返信まで数日頂戴する場合がございます。
                <br />
                ※内容によりご返信いたしかねる場合がございます。
                <br />
                あらかじめご了承ください。
            </span>

            <Link href={'/'} className="text-white text-[13px] py-2 px-5 rounded-full bg-[#0A6AC2]">
                HOMEに戻る
            </Link>
        </div>
    );
};

export default memo(Tab3);
