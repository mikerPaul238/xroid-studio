import { useEffect, useMemo, useState } from 'react';
import { Modal, Input, Button } from 'antd';
import CircularProgress from '@mui/material/CircularProgress';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import FieldTitle from '@src/components/Common/Form/FieldTitle';
import { handleUploadFile } from '@src/common/uploadImage/handleUploadFile';
import { createPopup, updatePopup } from '@src/common/commonApis/bannerAndUploadApis';
import { toast } from 'react-toastify';
import { usePopup } from '@src/store/atom/popups.atom';
import { PopupData } from '@src/types/types';
import { useAppSelector } from '@src/redux/store';

type Props = {
    open: boolean;
    onClose: () => void;
    item?: PopupData;
};

const schema = z.object({
    pageUrl: z.string().min(1, { message: 'URLを入力してください' }).url({ message: 'URLが無効です' }),
    url: z.string().url({ message: 'URLが無効です' }),
    title: z.string().min(1, { message: 'タイトルを入力してください' }),
    text: z.string(),
    titleButton: z.string().min(1, { message: 'ボタンのタイトルを入力してください' }),
});

export default function PopupModal({ open, onClose, item }: Props) {
    const studio = useAppSelector((state) => state.studioReducer.studio);
    const [image, setImage] = useState<string>(item?.url || '');
    const [loading, setLoading] = useState<boolean>(false);
    const [confirmLoading, setConfirmLoading] = useState<boolean>(false);
    const [adminPopup] = usePopup();

    const maxIndex = useMemo(() => {
        return adminPopup?.length || 0;
    }, [adminPopup]);

    const {
        setValue,
        reset,
        register,
        control,
        handleSubmit,
        formState: { errors },
    } = useForm({
        resolver: zodResolver(schema),
        defaultValues: {
            pageUrl: item?.pageUrl || '',
            url: item?.url || '',
            title: item?.title || '',
            text: item?.text || '',
            titleButton: item?.titleButton || '',
        },
    });

    useEffect(() => {
        if (item) {
            setValue('pageUrl', item.pageUrl || '');
            setValue('url', item.url || '');
            setValue('title', item.title || '');
            setValue('text', item.text || '');
            setValue('titleButton', item.titleButton || '');
            setImage(item.url || '');
        }
    }, [item, setValue]);

    const handleChangeImage = async (e) => {
        const file = e?.target?.files[0];
        if (image) setImage('');
        setLoading(true);
        try {
            if (!file) return;
            await handleUploadFile(file, 'bannerPopup').then((url) => {
                setImage(url);
                setValue('url', url);
            });
        } catch (e) {
            console.log(e);
        } finally {
            setLoading(false);
        }
    };

    const onFormSubmit = async (data) => {
        setConfirmLoading(true);
        const payload = {
            ...data,
            userId: studio?.id,
            index: maxIndex,
        };
        if (item) {
            payload.id = item.id;
            await updatePopup(payload)
                .then(() => {
                    toast.success('更新しました');
                })
                .catch((error) => {
                    toast.error(error);
                })
                .finally(() => {
                    setConfirmLoading(false);
                    onClose();
                });
        } else {
            await createPopup(payload)
                .then(() => {
                    toast.success('追加しました');
                })
                .catch((error) => {
                    toast.error(error);
                })
                .finally(() => {
                    setConfirmLoading(false);
                    onClose();
                });
        }
    };

    const handleClose = (): void => {
        reset();
        setImage('');
        onClose();
    }

    return (
        <Modal
            onOk={handleSubmit(onFormSubmit)}
            centered
            open={open}
            title={item ? 'ポップアップ編集' : 'ポップアップ追加'}
            confirmLoading={confirmLoading}
            onCancel={handleClose}
        >
            <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-4">
                <div className="flex flex-col items-center w-full mt-6">
                    <>
                        <div className="flex gap-6 w-full">
                            <div className="w-full">
                                <FieldTitle name="タイトル" required />
                                <Controller
                                    name="title"
                                    control={control}
                                    render={({ field }) => (
                                        <Input
                                            placeholder="タイトル"
                                            status={!!errors.title ? 'error' : ''}
                                            {...field}
                                            size="large"
                                        />
                                    )}
                                />
                                {errors.title && <p className="x-error">{errors.title.message as string}</p>}
                            </div>
                            <div className="w-full">
                                <FieldTitle name="ボタンのタイトル" required />
                                <Controller
                                    name="titleButton"
                                    control={control}
                                    render={({ field }) => (
                                        <Input
                                            placeholder="ボタンのタイトル"
                                            status={!!errors.titleButton ? 'error' : ''}
                                            {...field}
                                            size="large"
                                        />
                                    )}
                                />
                                {errors.titleButton && (
                                    <p className="x-error">{errors.titleButton.message as string}</p>
                                )}
                            </div>
                        </div>
                        <div className="flex gap-6 w-full mt-2">
                            <div className="w-full">
                                <FieldTitle name="URL" required />
                                <Controller
                                    name="pageUrl"
                                    control={control}
                                    render={({ field }) => (
                                        <Input
                                            placeholder="URL"
                                            status={!!errors.pageUrl ? 'error' : ''}
                                            {...field}
                                            size="large"
                                        />
                                    )}
                                />
                                {errors.pageUrl && <p className="x-error">{errors.pageUrl.message as string}</p>}
                            </div>
                        </div>
                        <div className="flex gap-6 w-full mt-2">
                            <div className="w-full">
                                <FieldTitle name="説明" />
                                <Controller
                                    name="text"
                                    control={control}
                                    render={({ field }) => (
                                        <Input.TextArea
                                            rows={2}
                                            placeholder="説明"
                                            status={!!errors.text ? 'error' : ''}
                                            {...field}
                                            size="large"
                                        />
                                    )}
                                />
                                {errors.text && <p className="x-error">{errors.text.message as string}</p>}
                            </div>
                        </div>
                        <div className="w-full mt-2">
                            <FieldTitle name="画像" required />
                            <Button
                                color="primary"
                                aria-label="upload picture"
                                className="border-[1px] border-dashed border-black/20 h-52 w-full rounded-md flex items-center justify-center overflow-hidden"
                            >
                                <label className="flex items-center justify-center w-full h-full cursor-pointer">
                                    <input
                                        onChange={(event) => handleChangeImage(event)}
                                        hidden
                                        accept="image/*"
                                        type="file"
                                    />
                                    {loading ? (
                                        <CircularProgress />
                                    ) : (
                                        <img
                                            src={image ? image : '/icons/add-image.svg'}
                                            alt="banner/popup"
                                            className={` w-[452px] h-[208px] object-contain`}
                                        />
                                    )}
                                </label>
                            </Button>
                            <Controller
                                name="url"
                                control={control}
                                render={({ field }) => (
                                    <Input
                                        value={image}
                                        placeholder="URL"
                                        status={!!errors.url ? 'error' : ''}
                                        {...field}
                                        size="large"
                                        className="hidden"
                                    />
                                )}
                            />
                            {errors.url && <p className="x-error">{errors.url.message as string}</p>}
                        </div>
                    </>
                </div>
            </form>
        </Modal>
    );
}
