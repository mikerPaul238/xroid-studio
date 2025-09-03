import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';

import { PromptCategoryValues } from '@src/types/promptCategory';
import { Category } from '@src/types/types';

import FieldTitle from '@src/components/Common/Form/FieldTitle';
import { Input, Modal } from 'antd';

const schema = z
    .object({
        name: z
            .string()
            .min(1, { message: 'タイトルを入力してください' })
            .max(20, { message: '20文字以内で入力してください' }),
    })
    .refine(
        (value) => {
            const isValid = value.name.trim() !== '';
            if (isValid) {
                return true;
            }
            return false;
        },
        {
            message: 'タイトルを入力してください',
            path: ['name'],
        }
    );

type Props = {
    open: boolean;
    onClose: () => void;
    onSubmit: (value: PromptCategoryValues) => void;
    category: Category;
};

const CategoryModal = ({ open, onClose, onSubmit, category }: Props) => {
    const {
        control,
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<PromptCategoryValues>({
        resolver: zodResolver(schema),
        mode: 'all',
        defaultValues: {
            name: category?.name || '',
        },
    });

    return (
        <Modal
            centered
            open={open}
            onCancel={onClose}
            title="プロンプトカテゴリを追加"
            okText={'保存'}
            onOk={handleSubmit(onSubmit)}
        >
            <form onSubmit={handleSubmit(onSubmit)}>
                <div className="w-full">
                    <FieldTitle name="タイトル" required />
                    <Controller
                        name="model"
                        {...register('name')}
                        control={control}
                        render={({ field }) => (
                            <Input
                                placeholder="タイトルを入力してください"
                                status={!!errors.name ? 'error' : ''}
                                {...field}
                                size="large"
                            />
                        )}
                    />
                    {errors.name && <p className="x-error">{errors.name.message}</p>}
                </div>
            </form>
        </Modal>
    );
};

export default CategoryModal;
