import React, { useEffect, useMemo, useState } from 'react';
import { Prompt, TAction } from '@src/types/prompt';
import { PromptCategory } from '@src/types/promptCategory';
import { CssTextField } from '@src/components/custom/CssTextField';
import { PromptValues } from '@src/types/prompt';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Actions from './Partials/Actions';
import { BlockPrompt, BlockPromptInput } from '@src/types/block';
import TextareaAutosizeCustom from '../custom/TextareaAutosize';
import GroupChecboxAiModel from './Partials/GroupChecboxAiModel';
import { TextField } from '@mui/material';

interface Props {
    className?: string;
    category: PromptCategory;
    prompt?: Prompt;
    onSubmit?: (value: PromptValues) => void;
    onReset?: () => void;
    onDelete?: () => void;
    onSave?: () => void;
    onEdit?: () => void;
    onSelect?: (value: Prompt) => void;
    action?: TAction;
    block?: BlockPrompt | BlockPromptInput;
}

const schema = z
    .object({
        id: z.string().optional(),
        name: z
            .string()
            .min(1, { message: 'プロンプト名を入力してください' })
            .max(20, { message: '20文字以内で入力してください' }),
        promptCategoryId: z.string().optional(),
        adminPrompt1: z.string().optional(),
        userInput: z.string().optional(),
        adminPrompt2: z.string().optional(),
        modelIds: z.array(z.string()).optional(),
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
            message: 'プロンプト名を入力してください',
            path: ['name'],
        }
    );

const PromptEditor = ({
    className,
    category,
    prompt,
    onSubmit,
    onReset,
    onDelete,
    onSave,
    onEdit,
    onSelect,
    action = 'editor',
    block,
}: Props) => {
    const [modelAiList, setModelAiList] = React.useState([]);

    const onActiveAiModel = (modelId: string) => {
        const index = modelAiList.indexOf(modelId);

        if (index === -1) {
            setModelAiList([...modelAiList, modelId]);
        } else {
            const updatedList = [...modelAiList];
            updatedList.splice(index, 1);
            setModelAiList(updatedList);
        }
    };

    const {
        setValue,
        register,
        reset,
        handleSubmit,
        formState: { errors },
    } = useForm<PromptValues>({
        resolver: zodResolver(schema),
        mode: 'all',
        defaultValues: {
            id: prompt?.id || '',
            name: prompt?.name || '',
            promptCategoryId: prompt?.promptCategoryId || category?.id,
            adminPrompt1: prompt?.adminPrompt1 || '',
            userInput: prompt?.userInput || '',
            adminPrompt2: prompt?.adminPrompt2 || '',
            model: prompt?.model || '',
            version: prompt?.version || '',
        },
    });

    useEffect(() => {
        setValue('modelIds', modelAiList);
    }, [modelAiList]);

    useEffect(() => {
        if (prompt || block) {
            if (block) {
                setValue('adminPrompt1', block?.data?.adminPrompt1 || '');
                setValue('userInput', block?.data?.userInput || '');
                setValue('adminPrompt2', block?.data?.adminPrompt2 || '');
                return;
            }
            setValue('id', prompt?.id || '');
            setValue('name', prompt?.name || '');
            setValue('promptCategoryId', prompt?.promptCategoryId || '');
            setValue('adminPrompt1', prompt?.adminPrompt1 || '');
            setValue('userInput', prompt?.userInput || '');
            setValue('adminPrompt2', prompt?.adminPrompt2 || '');
            setValue('model', prompt?.model || '');
            setValue('version', prompt?.version || '');
            setModelAiList(prompt?.modelIds || []);
        } else {
            reset();
            setModelAiList([]);
        }
    }, [prompt, block]);

    const isTemplate = useMemo(() => {
        return action === 'template' ? true : false;
    }, [action]);

    return (
        <form className={className}>
            {isTemplate ? (
                <div className="w-full flex justify-center text-[24px] mb-[20px]">
                    {prompt?.name ? prompt?.name : ''}
                </div>
            ) : (
                <TextField
                    placeholder="プロンプト名を入力してください"
                    {...register('name')}
                    className="w-full mb-[10px]"
                    error={!!errors.name}
                    size={'small'}
                    helperText={errors.name?.message}
                />
            )}
            <TextareaAutosizeCustom
                isDisabled={isTemplate}
                register={register('adminPrompt1')}
                maxRows={6}
                minRows={5}
                placeholder="管理者プロンプト入力してください"
                className="w-full mb-[10px] !bg-[#CEE3C0]"
                error={!!errors.adminPrompt1}
                helperText={errors.adminPrompt1?.message}
            />
            <TextField
                disabled={isTemplate}
                placeholder="ユーザー入力アシスト（プレースホルダー）"
                {...register('userInput')}
                size={'small'}
                className="w-full mb-[10px]"
                error={!!errors.userInput}
                helperText={errors.userInput?.message}
            />
            <TextareaAutosizeCustom
                isDisabled={isTemplate}
                register={register('adminPrompt2')}
                maxRows={6}
                minRows={5}
                placeholder="管理者プロンプト入力してください"
                className="w-full mb-[10px] !bg-[#CEE3C0]"
                error={!!errors.adminPrompt2}
                helperText={errors.adminPrompt2?.message}
            />
            <GroupChecboxAiModel action={action} data={modelAiList} onActive={onActiveAiModel} />
            {action === 'editor' && (
                <Actions
                    action={action}
                    item={prompt}
                    onCancel={onReset}
                    onSave={handleSubmit(onSubmit)}
                    onDelete={onDelete}
                />
            )}

            {action === 'template' && <Actions action={action} item={prompt} onEdit={onEdit} onCopy={onSave} />}

            {action === 'copy' && (
                <Actions
                    action={action}
                    category={category}
                    item={prompt}
                    onCancel={onReset}
                    onSave={handleSubmit(onSubmit)}
                />
            )}

            {action === 'select' && (
                <Actions
                    action={action}
                    item={prompt}
                    onSave={handleSubmit(onSubmit)}
                    onCancel={onReset}
                    onDelete={onDelete}
                    onSelect={() => onSelect(prompt)}
                />
            )}

            {action === 'copyAndSave' && (
                <Actions action={action} category={category} onSave={handleSubmit(onSubmit)} />
            )}
        </form>
    );
};

export default PromptEditor;
