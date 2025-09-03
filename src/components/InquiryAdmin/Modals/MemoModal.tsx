import InquiryApi from '@src/common/commonApis/inquiryApi';
import { getInquiryType } from '@src/constants/inquiry';
import { Inquiry } from '@src/types/types';
import { Modal } from 'antd';
import { toast } from 'react-toastify';
import { Input } from 'antd';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import ErrorMessage from '@src/components/Common/Partials/ErrorMessage';
import { useEffect } from 'react';
const { TextArea } = Input;

const schema = z.object({
    memo: z.string().max(1000, '1000文字以下で入力してください'),
});

interface Props {
    open: boolean;
    onClose: () => void;
    record: Inquiry;
    fetchStudioList: () => void;
}

const MemoModal = ({ open, onClose, record, fetchStudioList }: Props) => {
    const {
        control,
        register,
        watch,
        handleSubmit,
        formState: { errors },
        trigger,
        reset,
    } = useForm({
        resolver: zodResolver(schema),
        defaultValues: {
            memo: record.memo ?? '',
        },
    });

    useEffect(() => {
        reset({
            memo: record.memo ?? '',
        });
    }, [record, open]);

    const onSubmit = async (data) => {
        await InquiryApi.update({
            id: record.id,
            memo: data.memo ?? null,
        })
            .then(() => {
                fetchStudioList();
                onClose();
            })
            .catch((error) => {
                toast.error(error);
            });
    };
    return (
        <Modal open={open} centered onOk={handleSubmit(onSubmit)} onCancel={onClose} className="mt-[50px]" title="編集">
            <div className="max-w-[calc(100%-40px)] w-[530px] mx-auto flex flex-col justify-between">
                <div className="flex flex-col gap-y-[20px]">
                    <div className="flex flex-col gap-[10px]">
                        <span className="font-bold text-[#1F4199]">お名前</span>
                        <span className="text-[#212123]">
                            {record?.familyName}
                            {record?.givenName}
                        </span>
                    </div>

                    <div className="flex flex-col gap-[10px]">
                        <span className=" font-bold text-[#1F4199]">メールアドレス</span>
                        <span className="text-[#212123] ">{record.email ?? ''}</span>
                    </div>

                    <div className="flex flex-col gap-[15px]">
                        <span className="text-[#1F4199] font-bold">問い合わせ種別</span>
                        <span className="text-[#212123]">{getInquiryType(record.type)}</span>
                    </div>

                    <div className="flex flex-col gap-[15px]">
                        <span className="text-[#1F4199] font-bold">問い合わせ内容</span>
                        {record.reasons && (
                            <span
                                className="text-[#212123]"
                                dangerouslySetInnerHTML={{
                                    __html: record.reasons.replaceAll('\n', '<br/>'),
                                }}
                            ></span>
                        )}
                    </div>
                    <form>
                        <div className="flex flex-col gap-[5px]">
                            <span className="text-[#1F4199] font-bold">備考</span>
                            <Controller
                                {...register('memo')}
                                control={control}
                                render={({ field }) => (
                                    <TextArea
                                        {...field}
                                        placeholder=""
                                        status={!!errors?.memo?.message ? 'error' : ''}
                                        rows={6}
                                        onBlur={(e) => {
                                            trigger('memo');
                                        }}
                                    />
                                )}
                            />

                            <div className="flex justify-start">
                                {errors?.memo?.message && <ErrorMessage text={errors.memo.message} />}
                            </div>
                            <div className="flex justify-end">
                                <span className="text-[#212123] text-[11px]">
                                    {watch('memo') ? watch('memo').length : 0}/1000
                                </span>
                            </div>
                        </div>
                    </form>
                </div>
            </div>
        </Modal>
    );
};

export default MemoModal;
