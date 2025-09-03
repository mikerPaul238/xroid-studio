import React, { useEffect, useState } from 'react';
import DialogBase from './DialogBase';
import { PlusOutlined } from '@ant-design/icons';
import { Tag } from 'antd';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { CssTextField } from '@src/components/custom/CssTextField';
import InviteCreatorApi from '@src/common/commonApis/inviteCreator';
import { toast } from 'react-toastify';
import FieldTitle from '@src/components/Common/Form/FieldTitle';

interface Props {
    open: boolean;
    onClose: () => void;
    title: string;
}

const stringArray = z.string();

const schema = z
    .object({
        email: z.string().optional(),
        company: z
            .string()
            .min(1, { message: '会社名を入力してください' })
            .max(20, { message: '20文字以内で入力してください' }),
        emails: z.array(stringArray).optional(),
    })
    .refine(
        (data) => {
            if (!data?.email) return true;
            const isValid = /^\s*([^\s@]+@[^\s@]+\.[^\s@]+)?\s*$/.test(data?.email);
            if (isValid) {
                return true;
            }
            return false;
        },
        {
            message: '有効なメールアドレスではありません',
            path: ['email'],
        }
    )
    .refine(
        (data) => {
            if (data?.emails?.length) {
                return true;
            }
            return false;
        },
        {
            message: 'メールを入力してください',
            path: ['emails'],
        }
    );

interface InviteValues {
    email: string;
    company: string;
    emails: string[];
}

interface Props {
    open: boolean;
    onClose: () => void;
    loading?: boolean;
}

const InviteCreatorModal = ({ open, onClose, title }: Props) => {
    const [inputVisible, setInputVisible] = useState<boolean>(false);
    const [isLoading, setIsLoading] = useState<boolean>(false);

    const {
        register,
        handleSubmit,
        setValue,
        reset,
        watch,
        clearErrors,
        formState: { errors },
    } = useForm<InviteValues>({
        resolver: zodResolver(schema),
        mode: 'all',
        defaultValues: {
            email: '',
            company: '',
            emails: [],
        },
    });
    const emails = watch('emails');
    const email = watch('email');
    const company = watch('company');

    useEffect(() => {
        reset();
    }, [open]);

    const handleClose = (removedEmail: string) => {
        const newEmails = emails.filter((tag) => tag !== removedEmail);
        setValue('emails', newEmails);
    };

    const showInput = () => {
        setInputVisible(true);
    };

    const handleInputConfirm = (e) => {
        if (e.keyCode == 13 && !errors.email?.message) {
            if (email && emails.indexOf(email) === -1) {
                setValue('emails', [...emails, email]);
            }
            setInputVisible(false);
            setValue('email', '');
            clearErrors('email');
            clearErrors('emails');
        }
    };

    const forMap = (tag: string) => (
        <span key={tag} style={{ display: 'inline-block' }}>
            <Tag
                closable
                className="mb-1"
                onClose={(e) => {
                    e.preventDefault();
                    handleClose(tag);
                }}
            >
                {tag}
            </Tag>
        </span>
    );

    const tagPlusStyle: React.CSSProperties = {
        borderStyle: 'dashed',
        height: '40px',
        width: '100%',
    };

    const onSubmit = () => {
        setIsLoading(true);
        InviteCreatorApi.invite({ emails, company })
            .then(() => {
                toast.success('ユーザが招待されました');
                onClose();
            })
            .catch(() => {
                toast.error('システムが発生しました');
            })
            .finally(() => {
                setIsLoading(false);
            });
    };

    return (
        <DialogBase open={open} onClose={onClose} loading={isLoading} onSubmit={handleSubmit(onSubmit)} title={title}>
            <div style={{ marginBottom: 16 }}>{emails.map(forMap)}</div>
            <div className="mx-1">
                <FieldTitle name="メール" required />
                {inputVisible ? (
                    <>
                        <CssTextField
                            {...register('email')}
                            size="small"
                            className="w-full"
                            onBlur={handleInputConfirm}
                            onKeyDown={handleInputConfirm}
                            placeholder="メールを追加（enter/returnキーで確定）"
                            error={!!errors.email}
                            helperText={errors.email?.message}
                        />
                    </>
                ) : (
                    <>
                        <Tag className="pt-2" onClick={showInput} style={tagPlusStyle}>
                            <PlusOutlined /> メールを追加
                        </Tag>
                        {errors.emails?.message && (
                            <span className="text-[#d32f2f] text-[12px] mt-1 ml-2">{errors.emails?.message}</span>
                        )}
                    </>
                )}
            </div>
            <div className="mx-1">
                <FieldTitle name="会社名" required />
                <CssTextField
                    {...register('company')}
                    type="text"
                    size="small"
                    className="w-full"
                    placeholder="会社名を入力してください"
                    error={!!errors.company}
                    helperText={errors.company?.message}
                />
            </div>
        </DialogBase>
    );
};

export default InviteCreatorModal;
