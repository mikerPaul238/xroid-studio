import { zodResolver } from '@hookform/resolvers/zod';
import FieldTitle from '@src/components/Common/Form/FieldTitle';
import { Category } from '@src/types/types';
import { Input, InputNumber, Modal, Select } from 'antd';
import React, { useEffect, useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { z } from 'zod';
import { TActionType } from '..';
import { createCategories, createParentCategories } from '@src/common/commonApis/categoriesApi';

type EditorModalProps = {
    open: boolean;
    onClose: () => void;
    value: Category | null;
    onRefresh: () => void;
    action: TActionType;
    root?: boolean;
    rootOptions?: Category[];
};

type CategoryValues = {
    parentId: string;
    name: string;
    index: number;
};

const EditorModal: React.FC<EditorModalProps> = ({
    root = false,
    rootOptions,
    open,
    onClose,
    value,
    action,
    onRefresh,
}) => {
    const schema = z
        .object({
            parentId: z.string({ message: 'カテゴリーを選択してください' }).optional().default(''),
            name: z.string().min(1, { message: 'タイトルを入力してください' }),
            index: z.number().optional().default(0),
        })
        .refine(
            (value) => {
                if (root) return true;
                const isValid = value.parentId.trim() !== '';
                if (isValid) {
                    return true;
                }
                return false;
            },
            {
                message: 'カテゴリーを選択してください',
                path: ['parentId'],
            }
        )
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

    const [confirmLoading, setConfirmLoading] = useState<boolean>(false);
    const {
        setValue,
        register,
        control,
        handleSubmit,
        reset,
        watch,
        formState: { errors },
    } = useForm<CategoryValues>({
        resolver: zodResolver(schema),
        defaultValues: {
            name: value?.name || '',
            parentId: value?.name || '',
            index: Number(value?.index) || 0,
        },
    });
    const title = useMemo(() => {
        switch (action) {
            case 'edit':
                return 'タグの編集';
            case 'create':
                return 'タグの追加';
            case 'rootEdit':
                return 'カテゴリーの編集';
            case 'rootCreate':
                return 'カテゴリーの追加';
            default:
        }
    }, [action]);

    const onFormSubmit = async (values: CategoryValues) => {
        setConfirmLoading(true);
        switch (action) {
            case 'create':
                await createCategories(values)
                    .then(() => {
                        toast.success('タグを追加しました。');
                    })
                    .catch((e) => toast.error(e))
                    .finally(() => {
                        setConfirmLoading(false);
                        onClose();
                    });
                break;
            case 'edit':
                break;
            case 'rootCreate':
                await createParentCategories(values)
                    .then(() => {
                        toast.success('カテゴリーを追加しました。');
                    })
                    .catch((e) => toast.error(e))
                    .finally(() => {
                        setConfirmLoading(false);
                        onClose();
                    });
                break;
            case 'rootEdit':
                break;
            default:
        }
    };

    useEffect(() => {
        if (open) {
            reset({
                name: value?.name || '',
                parentId: value?.parentId || (root ? '' : null),
                index: Number(value?.index) || 0,
            });
        }
    }, [value, open, reset]);

    return (
        <Modal
            centered
            open={open}
            title={title}
            onCancel={onClose}
            onOk={handleSubmit(onFormSubmit)}
            okText="保存"
            confirmLoading={confirmLoading}
        >
            <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-4">
                <div className="w-full mb-2">
                    {!root && (
                        <>
                            <FieldTitle name="カテゴリー" required />
                            <Controller
                                name="parentId"
                                {...register('parentId')}
                                control={control}
                                render={({ field }) => (
                                    <Select
                                        status={!!errors.parentId ? 'error' : ''}
                                        {...field}
                                        className="w-full"
                                        size="large"
                                        options={rootOptions}
                                        placeholder="カテゴリーを選択してください"
                                    ></Select>
                                )}
                            />
                            {errors.parentId && <p className="x-error">{errors.parentId.message}</p>}
                        </>
                    )}
                </div>
                <div className="w-full mb-2">
                    <FieldTitle name="タグ名" required />
                    <Controller
                        name="name"
                        {...register('name')}
                        control={control}
                        render={({ field }) => (
                            <Input
                                placeholder="タグ名を入力してください"
                                status={!!errors.name ? 'error' : ''}
                                {...field}
                                size="large"
                            />
                        )}
                    />
                    {errors.name && <p className="x-error">{errors.name.message}</p>}
                </div>

                <div className="w-full">
                    <FieldTitle name="順番" />
                    <Controller
                        name="index"
                        {...register('index')}
                        control={control}
                        render={({ field }) => (
                            <InputNumber
                                status={!!errors.index ? 'error' : ''}
                                className="w-full"
                                {...field}
                                type="number"
                                size="large"
                            />
                        )}
                    />
                    {errors.index && <p className="x-error text-xs mt-1">{errors.index.message}</p>}
                </div>
            </form>
        </Modal>
    );
};

export default EditorModal;
