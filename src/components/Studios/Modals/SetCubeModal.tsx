import { zodResolver } from '@hookform/resolvers/zod';
import StudioApi from '@src/common/commonApis/studioApi';
import FieldTitle from '@src/components/Common/Form/FieldTitle';
import { Studio } from '@src/types/types';
import { InputNumber, Modal } from 'antd';
import React, { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { z } from 'zod';

type SetCubeModalProps = {
    open: boolean;
    onCancel: () => void;
    value: Studio | null;
    onRefresh: () => void;
};

const schema = z.object({
    energyCube: z.number(),
});

const SetCubeModal: React.FC<SetCubeModalProps> = ({ open, onCancel, value, onRefresh }) => {
    const [confirmLoading, setConfirmLoading] = useState<boolean>(false);
    const [isConfirmationModalOpen, setIsConfirmationModalOpen] = useState<boolean>(false);
    const [data, setData] = useState(null);

    const {
        register,
        control,
        handleSubmit,
        reset,
        formState: { errors },
    } = useForm({
        resolver: zodResolver(schema),
        defaultValues: {
            energyCube: 0,
        },
    });

    const onFormSubmit = async (data) => {
        setData({
            email: value?.email,
            cube: data.energyCube,
        });
        setIsConfirmationModalOpen(true);
        onCancel();
    };

    const onConfirmSubmit = async () => {
        setConfirmLoading(true);
        await StudioApi.setCube(data)
            .then(() => {
                onRefresh();
                toast.success('追加しました');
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
                setIsConfirmationModalOpen(false);
            });
    };

    useEffect(() => {
        reset();
    }, [value, open]);

    return (
        <>
            <Modal
                centered
                open={open}
                title="キューブプラス"
                onCancel={onCancel}
                onOk={handleSubmit(onFormSubmit)}
                className="w-[400px]"
                okText="保存"
                confirmLoading={confirmLoading}
            >
                <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-4">
                    <div>
                        <FieldTitle name="キューブ" />
                        <Controller
                            name="energyCube"
                            {...register('energyCube')}
                            control={control}
                            render={({ field }) => (
                                <InputNumber type="number" {...field} className="w-full" size="large" />
                            )}
                        />
                        {errors.energyCube && <p className="x-error">{errors.energyCube.message}</p>}
                    </div>
                </form>
            </Modal>
            <Modal
                centered
                open={isConfirmationModalOpen}
                title="確認"
                onOk={onConfirmSubmit}
                onCancel={() => setIsConfirmationModalOpen(false)}
                okText="OK"
            >
                <p className="text-[18px] text-center font-bold">
                    本当に<strong>{data?.cube}キューブ</strong>を追加してもよろしいですか?
                </p>
            </Modal>
        </>
    );
};

export default SetCubeModal;
