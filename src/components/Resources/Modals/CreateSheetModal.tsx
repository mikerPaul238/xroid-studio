import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { BaseModal } from '@src/components/base';
import { Button, TextField } from '@mui/material';
import { LoadingButton } from '@mui/lab';
import SheetApi from '@src/common/commonApis/sheetApi';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import axios from 'axios';
import FieldTitle from '@src/components/Common/Form/FieldTitle';

interface Props {
    isOpen: boolean;
    onClose: () => void;
    onRefresh: () => void;
}

interface SheetValues {
    url: string;
}

const matchRegex = /\/spreadsheets\/d\/([^/]+)\//;

const schema = z
    .object({
        url: z.string().min(1, { message: 'URLを入力してください' }),
    })
    .refine(
        (value) => {
            const isValid = value.url.trim() !== '';
            if (isValid) {
                return true;
            }
            return false;
        },
        {
            message: 'URLを入力してください',
            path: ['url'],
        }
    );

const CreateSheetModal = ({ isOpen, onClose, onRefresh }: Props) => {
    const [isLoading, setIsLoading] = useState(false);

    const {
        register,
        handleSubmit,
        formState: { errors },
        setError,
        reset,
    } = useForm<SheetValues>({
        resolver: zodResolver(schema),
        mode: 'all',
        defaultValues: {
            url: '',
        },
    });

    const extractId = (url: string) => {
        const match = matchRegex.exec(url);
        return match && match[1] ? match[1] : url;
    };

    const onSubmit = async (values: SheetValues) => {
        const { url } = values;
        const id = extractId(url);
        setIsLoading(true);
        await SheetApi.create({
            spreadsheetId: id,
        })
            .then(({ data }) => {
                onClose();
                toast.success(data?.message, { autoClose: 3000 });
                onRefresh();
            })
            .catch((error) => {
                if (error instanceof axios.AxiosError && error?.response?.status === 404) {
                    setError('url', {
                        type: 'manual',
                        message: error?.response?.data?.message,
                    });
                } else {
                    toast.error(error, { autoClose: 3000 });
                }
            })
            .finally(() => {
                setIsLoading(false);
            });
    };

    useEffect(() => {
        reset();
    }, [isOpen]);

    return (
        <BaseModal
            isOpen={isOpen}
            handleClose={onClose}
            className="flex flex-col gap-3 laptop:flex-none laptop:gap-0 bg-white rounded-xl shadow-xl laptop:min-w-[400px] 2xl:min-w-[500px] p-5 laptop:p-0"
            header={
                <div>
                    <h1 className="text-xl text-center text-black">スプレッドシートを追加</h1>
                </div>
            }
        >
            <form className="px-7 pb-7">
                <div className="mb-2">
                    <FieldTitle name="プレゼンテーションURLまたID" required />
                    <TextField
                        {...register('url')}
                        error={!!errors.url}
                        helperText={errors.url?.message}
                        variant="outlined"
                        size="small"
                        fullWidth
                        className="bg-white mb-2"
                    />
                    <div className="text-xs mb-2 text-red-600">
                        ※スプレッドシートは「togo-a2894@appspot.gserviceaccount.com」と共有してください。
                    </div>
                </div>

                <div className="float-right">
                    <Button variant="text" className={`mr-2`} onClick={onClose}>
                        キャンセル
                    </Button>
                    <LoadingButton loading={isLoading} variant="contained" onClick={handleSubmit(onSubmit)}>
                        追加
                    </LoadingButton>
                </div>
            </form>
        </BaseModal>
    );
};

export default CreateSheetModal;
