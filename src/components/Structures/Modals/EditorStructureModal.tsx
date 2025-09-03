import React, { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { StructureValues } from '@src/types/structure';
import FieldTitle from '@src/components/Common/Form/FieldTitle';
import { Input, Modal } from 'antd';

type Props = {
    open: boolean;
    setOpen: (value: boolean) => void;
    onSubmit: (name: StructureValues) => void;
    name?: string;
};

export interface StructuresValue {
    name: string;
}

const schema = z.object({
    name: z
        .string()
        .min(1, { message: 'タイトルを入力してください' })
        .max(20, { message: '20文字以内で入力してください' })
        .refine((name) => name.trim() !== '', {
            message: 'タイトルを入力してください',
        }),
});

const EditorStructureModal = ({ open, onSubmit, setOpen, name }: Props) => {
    const {
        control,
        register,
        handleSubmit,
        setValue,
        reset,
        formState: { errors },
    } = useForm<StructuresValue>({
        resolver: zodResolver(schema),
        mode: 'all',
        defaultValues: {
            name: '',
        },
    });

    useEffect(() => {
        reset();
        if (name) {
            setValue('name', name || '');
        }
    }, [name, open]);

    return (
        <Modal
            open={open}
            centered
            title={name ? 'ストレージを編集' : 'ストレージを追加'}
            onClose={() => setOpen(false)}
            okText={'保存'}
            onOk={handleSubmit(onSubmit)}
            onCancel={() => setOpen(false)}
        >
            <form className="px-7 pb-2">
                <div className="mb-2">
                    <FieldTitle name="タイトル" required />
                    <Controller
                        name="name"
                        {...register('name')}
                        control={control}
                        render={({ field }) => <Input status={!!errors.name ? 'error' : ''} {...field} size="large" />}
                    />
                    {errors.name && <p className="x-error">{errors.name.message}</p>}
                </div>
            </form>
        </Modal>
    );
};

export default EditorStructureModal;
