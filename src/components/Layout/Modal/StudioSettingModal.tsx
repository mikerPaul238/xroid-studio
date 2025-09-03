import React, { useEffect, useMemo, useState } from 'react';
import DialogBase from './DialogBase';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { CssTextField } from '@src/components/custom/CssTextField';
import { toast } from 'react-toastify';
import FieldTitle from '@src/components/Common/Form/FieldTitle';
import { handleUploadFile } from '@src/common/uploadImage/handleUploadFile';
import { useAtom } from 'jotai';
import { userAtomWithStorage } from '@src/store/atom/user.atom';
import { Studio } from '@src/types/types';
import StudioApi from '@src/common/commonApis/studioApi';
import { getId } from '@src/common/getId';
import { Button, CircularProgress } from '@mui/material';
import InputAdornment from '@mui/material/InputAdornment';
import IconButton from '@mui/material/IconButton';
import AutorenewIcon from '@mui/icons-material/Autorenew';
import TextareaAutosizeCustom from '@src/components/custom/TextareaAutosize';

interface Props {
    studio: Studio;
    open: boolean;
    onClose: () => void;
    title?: string;
    onChange: (value: Studio) => void;
}

const schema = z
    .object({
        avatar: z.string().optional(),
        coverImage: z.string().optional(),
        introduction: z.string(),
        companyName: z
            .string()
            .min(1, { message: 'スタジオ名を入力してください' })
            .max(20, { message: '15文字以内で入力してください' }),
        authorName: z
            .string()
            .min(1, { message: '著者名を入力してください' })
            .max(20, { message: '20文字以内で入力してください' }),
        studioId: z
            .string()
            .min(1, { message: 'StudioIDを入力してください' })
            .max(20, { message: '20文字以内で入力してください' })
            .regex(/^[a-zA-Z0-9_-]+$/, {
                message: '半角英数もしくはアンダースコア以外の文字が含まれています',
            }),
    })
    .refine(
        (value) => {
            const isValid = value.companyName.trim() !== '';
            if (isValid) {
                return true;
            }
            return false;
        },
        {
            message: 'スタジオ名を入力してください',
            path: ['companyName'],
        }
    )
    .refine(
        (value) => {
            const isValid = value.authorName.trim() !== '';
            if (isValid) {
                return true;
            }
            return false;
        },
        {
            message: '著者名を入力してください',
            path: ['authorName'],
        }
    );

interface StudioValues {
    avatar: string;
    coverImage: string;
    introduction: string;
    companyName: string;
    authorName: string;
    studioId: string;
}

interface Props {
    open: boolean;
    onClose: () => void;
    loading?: boolean;
}

const NO_IMAGE_FREE = '/icons/no-image-free.png';
const NO_IMAGE_COVER_FREE = '/icons/default_cover_image.png';

const StudioSettingModal = ({ open, onClose, title, studio, onChange }: Props) => {
    const [userInfo] = useAtom<any>(userAtomWithStorage);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [loadingImage, setLoadingImage] = useState(false);

    const fullName = userInfo?.authorName || '';

    const handleChangeCover = async (e) => {
        if (e.target.files.length === 0) return;
        const url = await handleUploadFile(e.target.files[0], userInfo.id);
        setValue('coverImage', url ?? '');
        setLoadingImage(false);
    };
    const handleChangeAvatar = async (e) => {
        if (e.target.files.length === 0) return;
        const url = await handleUploadFile(e.target.files[0], userInfo.id);
        setValue('avatar', url ?? '');
        setLoadingImage(false);
    };

    const {
        register,
        handleSubmit,
        setValue,
        reset,
        watch,
        formState: { errors },
    } = useForm<StudioValues>({
        resolver: zodResolver(schema),
        mode: 'all',
        defaultValues: {
            avatar: '',
            coverImage: '',
            companyName: '',
            introduction: '',
            authorName: fullName,
            studioId: '',
        },
    });

    useEffect(() => {
        reset();
        if (studio) {
            setValue('avatar', studio?.avatar || '');
            setValue('coverImage', studio?.coverImage || '');
            setValue('companyName', studio?.name ?? '');
            setValue('introduction', studio?.introduction ?? '');
            setValue('authorName', studio?.authorName ?? fullName);
            setValue('studioId', studio?.studioId ?? '');
        }
    }, [open, studio]);

    const isExist = useMemo(() => {
        return studio?.avatar || studio?.coverImage || studio?.name || studio?.authorName || studio?.studioId;
    }, [studio]);

    const onSubmit = async (data: StudioValues) => {
        setIsLoading(true);
        const payload = {
            avatar: data.avatar,
            introduction: data.introduction,
            coverImage: data.coverImage,
            name: data.companyName,
            authorName: data.authorName,
            studioId: data.studioId,
        };

        if (isExist) {
            StudioApi.updateStudio(payload)
                .then(() => {
                    onChange(payload);
                    toast.success('スタジオ情報を更新しました');
                    onClose();
                })
                .catch((error) => {
                    toast.error(error);
                })
                .finally(() => {
                    setIsLoading(false);
                });
        } else {
            StudioApi.create(payload)
                .then(() => {
                    onChange(payload);
                    toast.success('スタジオを登録しました');
                    onClose();
                })
                .catch((error) => {
                    toast.error(error);
                })
                .finally(() => {
                    setIsLoading(false);
                });
        }
    };

    const setStudio = () => {
        setValue('studioId', getId('Xroid_', 10));
    };

    return (
        <DialogBase open={open} onClose={onClose} loading={isLoading} onSubmit={handleSubmit(onSubmit)} title={title}>
            <div className="flex flex-col items-center w-full space-y-6">
                <div className="w-full aspect-[20/6] border border-gray-300 border-dashed flex items-center justify-center rounded-md overflow-hidden shadow-md hover:shadow-lg transition-shadow duration-300 ease-in-out">
                    <Button color="primary" aria-label="upload cover picture" component="label">
                        <input hidden accept="image/*" type="file" onChange={handleChangeCover} />
                        {loadingImage ? (
                            <CircularProgress />
                        ) : (
                            <img
                                className="object-contain  w-full h-full rounded-md"
                                src={watch('coverImage') || NO_IMAGE_COVER_FREE}
                                alt="Cover"
                            />
                        )}
                    </Button>
                </div>

                <div className="h-[100px] w-[100px] border border-gray-300 border-dashed flex flex-col items-center justify-center rounded-full overflow-hidden shadow-md hover:shadow-lg transition-shadow duration-300 ease-in-out">
                    <Button color="primary" aria-label="upload avatar picture" component="label" className="mt-auto">
                        <input hidden accept="image/*" type="file" onChange={handleChangeAvatar} />
                        {loadingImage ? (
                            <CircularProgress />
                        ) : (
                            <img
                                className="object-cover w-[100px] h-[100px] rounded-full"
                                src={watch('avatar') || NO_IMAGE_FREE}
                                alt="Avatar"
                            />
                        )}
                    </Button>
                </div>
            </div>

            <div className="mx-1">
                <FieldTitle name="スタジオ名" required />
                <CssTextField
                    {...register('companyName')}
                    type="text"
                    size="small"
                    className="w-full"
                    placeholder="スタジオ名を入力してください"
                    error={!!errors.companyName}
                    helperText={errors.companyName?.message}
                />
            </div>
            <div className="mx-1">
                <FieldTitle name="著者名" required />
                <CssTextField
                    {...register('authorName')}
                    type="text"
                    size="small"
                    className="w-full"
                    placeholder="著者名を入力してください"
                    error={!!errors.authorName}
                    helperText={errors.authorName?.message}
                />
            </div>
            <div className="mx-1">
                <FieldTitle name="StudioID" required />
                <CssTextField
                    {...register('studioId')}
                    type="text"
                    size="small"
                    className="w-full"
                    placeholder="StudioIDを入力してください"
                    error={!!errors.studioId}
                    helperText={errors.studioId?.message}
                    InputProps={{
                        endAdornment: (
                            <InputAdornment position="end">
                                <IconButton onClick={() => setStudio()}>
                                    <AutorenewIcon />
                                </IconButton>
                            </InputAdornment>
                        ),
                    }}
                />
            </div>
            <div className="mx-1 mt-5">
                <FieldTitle name="自己紹介を入力してください" />
                <TextareaAutosizeCustom
                    placeholder="自己紹介を入力してください"
                    register={register('introduction')}
                    className=" w-full bg-[#F5F7FB]"
                />
            </div>
        </DialogBase>
    );
};

export default StudioSettingModal;
