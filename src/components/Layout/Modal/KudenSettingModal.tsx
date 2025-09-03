import React, { useEffect, useRef, useState } from 'react';
import IconButton from '@mui/material/IconButton';
import { Button, CircularProgress } from '@mui/material';
import { CssTextField } from '@src/components/custom/CssTextField';
import InputAdornment from '@mui/material/InputAdornment';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import copy from 'copy-to-clipboard';
import { toast } from 'react-toastify';
import AddIcon from '@mui/icons-material/Add';
import { isProd } from '@src/configs/constants';
import axios from 'axios';
import { createEnterprise } from '@src/common/commonApis/enterPriseApis';
import CachedIcon from '@mui/icons-material/Cached';
import { initializeApp } from 'firebase/app';
import { getFirestore } from '@firebase/firestore';
import { doc, setDoc } from 'firebase/firestore';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import TextareaAutosizeCustom from '@src/components/custom/TextareaAutosize';
import { z } from 'zod';
import { genId } from 'cf-gen-id';
import { useAtom } from 'jotai';
import { userAtomWithStorage } from '@src/store/atom/user.atom';
import moment from 'moment';
import DialogBase from '../Modal/DialogBase';
import FieldTitle from '@src/components/Common/Form/FieldTitle';
import classNames from 'classnames';
import { TEnterpriseSetting } from '@src/types/enterprise';
import useEnterprise from '@src/hooks/useEnterprise';

type Props = {
    open: boolean;
    onClose: () => void;
    title: string;
};

const schema = z.object({
    studioKey: z.string().min(1, { message: 'Xroid Studio API Keyを入力してください' }),
    openAPIKey: z.string().min(1, { message: 'Open API Keyを入力してください' }),
    endpoint: z.string().optional(),
    firebaseConfig: z.string().refine(
        (value) => {
            if (!value) return true;
            try {
                const parsed = JSON.parse(value);
                return typeof parsed === 'object' && parsed !== null;
            } catch (error) {
                return false;
            }
        },
        {
            message: 'FirebaseConfigの形ではありません',
        }
    ),
    disableEndButton: z.boolean().optional(),
});

function KudenSettingModal({ title, open, onClose }: Props) {
    const [userInfo] = useAtom(userAtomWithStorage);
    const { enterpriseStore, isLoading, mutate } = useEnterprise(userInfo?.id);
    const [loading, setLoading] = useState<boolean>(false);
    const [loadingSaveBtn, setLoadingSaveBtn] = useState<boolean>(false);
    const [isStudioKeyEditable, setIsStudioKeyEditable] = useState(false);
    const [isOpenAPIKeyEditable, setIsOpenAPIKeyEditable] = useState(false);
    const [isEndpointEditable, setIsEndpointEditable] = useState(false);
    const [isFireBaseEditable, setIsFireBaseEditable] = useState(false);
    const studioKeyRef = useRef(null);
    const openAPIKeyRef = useRef(null);
    const endpointRef = useRef(null);
    const {
        register,
        handleSubmit,
        formState: { errors },
        setValue,
        watch,
        reset,
    } = useForm<TEnterpriseSetting>({
        resolver: zodResolver(schema),
        mode: 'all',
        defaultValues: {
            studioKey: enterpriseStore?.studioKey ?? '',
            openAPIKey: enterpriseStore?.openAPIKey ?? '',
            endpoint: enterpriseStore?.endpoint ?? '',
            firebaseConfig: enterpriseStore?.firebaseConfig ?? '',
            disableEndButton: enterpriseStore?.disableEndButton ?? false,
        },
    });

    useEffect(() => {
        reset();
        if (enterpriseStore) {
            setValue('studioKey', enterpriseStore?.studioKey);
            setValue('openAPIKey', enterpriseStore?.openAPIKey);
            setValue('endpoint', enterpriseStore?.endpoint);
            setValue('disableEndButton', enterpriseStore?.disableEndButton);
            setValue(
                'firebaseConfig',
                Object.keys(enterpriseStore?.firebaseConfig ?? {}).length
                    ? JSON.stringify(enterpriseStore.firebaseConfig)
                    : ''
            );
        }
    }, [open, enterpriseStore]);

    const handleFireBaseEditClick = () => {
        setIsFireBaseEditable(!isFireBaseEditable);
        setIsOpenAPIKeyEditable(false);
        setIsEndpointEditable(false);
        setIsStudioKeyEditable(false);
    };

    const handleStudioKeyEditClick = () => {
        setIsStudioKeyEditable(!isStudioKeyEditable);
        setIsOpenAPIKeyEditable(false);
        setIsEndpointEditable(false);
        setIsFireBaseEditable(false);
        if (!isStudioKeyEditable) {
            setTimeout(() => {
                studioKeyRef.current.focus();
            }, 0);
        }
    };

    const handleOpenAPIKeyEditClick = () => {
        setIsOpenAPIKeyEditable(!isOpenAPIKeyEditable);
        setIsStudioKeyEditable(false);
        setIsEndpointEditable(false);
        setIsFireBaseEditable(false);
        if (!isOpenAPIKeyEditable) {
            setTimeout(() => {
                openAPIKeyRef.current.focus();
            }, 0);
        }
    };

    const handleEndpointEditClick = () => {
        setIsEndpointEditable(!isEndpointEditable);
        setIsStudioKeyEditable(false);
        setIsOpenAPIKeyEditable(false);
        setIsFireBaseEditable(false);
        if (!isEndpointEditable) {
            setTimeout(() => {
                endpointRef.current.focus();
            }, 0);
        }
    };
    const onCopy = () => {
        copy(enterpriseStore?.studioKey);
        if (enterpriseStore?.studioKey) {
            toast.success('XroidStudioAPIKeyをコピーしました。', { autoClose: 3000 });
        } else {
            toast.error('XroidStudioAPIKeyがありません。', { autoClose: 3000 });
        }
    };

    const checkFirebaseConfig = async (firebaseConfig: any) => {
        try {
            const appClient = initializeApp(firebaseConfig, genId({ prefix: 'app_', size: 16 }));
            const db = getFirestore(appClient);
            const collect = 'XRoidStudio';
            const id = genId({ prefix: 'xroid_', size: 16 });
            const checkConfigRef = doc(db, collect, id);
            const createdAt = moment(new Date()).format('YYYY-MM-DD HH:mm:ss');
            setDoc(checkConfigRef, { author: userInfo?.authorName, email: userInfo?.email, createdAt: createdAt });
            toast.success('Firebaseの設定に成功しました');
            return true;
        } catch (error) {
            toast.error('Firebaseの設定に失敗しました');
            return false;
        }
    };

    const onSubmit = async (values: TEnterpriseSetting) => {
        setLoadingSaveBtn(true);
        const firebaseConfig = watch('firebaseConfig');
        const isValid = isValidJson(firebaseConfig) ? await checkFirebaseConfig(JSON.parse(firebaseConfig)) : true;
        if (isValid) {
            try {
                const formData = {
                    ...values,
                    firebaseConfig: values?.firebaseConfig ? JSON.parse(values?.firebaseConfig) : {},
                    isPublic: false,
                };
                await createEnterprise(formData as any);
                toast.success('保存しました。');
                mutate();
                onClose();
            } catch (e) {
                console.log(e);
                toast.error('保存に失敗しました。');
            } finally {
                setLoadingSaveBtn(false);
            }
        }
        setLoadingSaveBtn(false);
    };

    const handleCreateKey = async () => {
        const CREATE_KEY_URL = isProd()
            ? 'https://api2.geniam.com/v1/keys/create'
            : 'https://api2stg.geniam.com/v1/keys/create';
        setLoading(true);
        await axios
            .post(CREATE_KEY_URL)
            .then(({ data }) => {
                setValue('studioKey', data?.data?.key ?? '');
            })
            .catch((error) => {
                toast.error(error);
            })
            .finally(() => {
                setLoading(false);
            });
    };

    const isValidJson = (value: string): boolean => {
        try {
            const parsed = JSON.parse(value);
            return typeof parsed === 'object' && parsed !== null;
        } catch (error) {
            return false;
        }
    };

    return (
        <DialogBase
            open={open}
            onClose={onClose}
            loading={loadingSaveBtn}
            onSubmit={handleSubmit(onSubmit)}
            title={title}
        >
            <div className="pr-2 pl-4 flex flex-col gap-3 text-black">
                <Button
                    variant="contained"
                    size="small"
                    endIcon={
                        loading ? (
                            <CircularProgress size={20} />
                        ) : enterpriseStore?.studioKey ? (
                            <CachedIcon />
                        ) : (
                            <AddIcon />
                        )
                    }
                    disabled={loading}
                    className={'w-[300px]'}
                    onClick={handleCreateKey}
                >
                    {enterpriseStore?.studioKey ? 'Xroid Studio API Key 再作成' : 'Xroid Studio API Key 作成'}
                </Button>
                <div className="mx-1">
                    <FieldTitle name="Xroid Studio APIkey" required />
                    <div className="flex gap-4 items-center">
                        <CssTextField
                            {...register('studioKey')}
                            type="text"
                            size="small"
                            className="w-full"
                            inputRef={studioKeyRef}
                            placeholder="Xroid Studio APIkey"
                            error={!!errors.studioKey}
                            helperText={errors.studioKey?.message ?? ''}
                            sx={{
                                '& .MuiOutlinedInput-root': {
                                    '&.Mui-focused fieldset': {
                                        borderColor: isStudioKeyEditable ? '#1976D2' : '',
                                    },
                                },
                            }}
                            InputProps={{
                                readOnly: !isStudioKeyEditable,
                                endAdornment: (
                                    <InputAdornment position="end" className={'cursor-copy'} onClick={onCopy}>
                                        <ContentCopyIcon />
                                    </InputAdornment>
                                ),
                            }}
                        />
                        <IconButton
                            className={`m-1 cursor-pointer ${isStudioKeyEditable ? 'bg-[#DAE7F6]' : ''}`}
                            onClick={handleStudioKeyEditClick}
                        >
                            <img
                                src={isStudioKeyEditable ? '/icons/editIconActive.svg' : '/icons/editIcon.svg'}
                                className={`w-6 h-6`}
                            />
                        </IconButton>
                    </div>
                </div>
                <div className="mx-1">
                    <FieldTitle name="Open APIkey" required />
                    <div className="flex gap-4 items-center">
                        <CssTextField
                            {...register('openAPIKey')}
                            type="text"
                            size="small"
                            className="w-full"
                            error={!!errors.openAPIKey}
                            helperText={errors.openAPIKey?.message}
                            inputRef={openAPIKeyRef}
                            sx={{
                                '& .MuiOutlinedInput-root': {
                                    '&.Mui-focused fieldset': {
                                        borderColor: isOpenAPIKeyEditable ? '#1976D2' : '',
                                    },
                                },
                            }}
                            placeholder="Open APIkey 入力"
                            inputProps={{
                                readOnly: !isOpenAPIKeyEditable,
                            }}
                        />
                        <IconButton
                            className={`m-1 cursor-pointer ${isOpenAPIKeyEditable ? 'bg-[#DAE7F6]' : ''}`}
                            onClick={handleOpenAPIKeyEditClick}
                        >
                            <img
                                src={isOpenAPIKeyEditable ? '/icons/editIconActive.svg' : '/icons/editIcon.svg'}
                                className={`w-6 h-6`}
                            />
                        </IconButton>
                    </div>
                </div>

                <div className="mx-1">
                    <FieldTitle name="End Point" />
                    <div className="flex gap-4 items-center">
                        <CssTextField
                            {...register('endpoint')}
                            type="text"
                            size="small"
                            className="w-full"
                            error={!!errors.endpoint}
                            helperText={errors.endpoint?.message}
                            inputRef={endpointRef}
                            sx={{
                                '& .MuiOutlinedInput-root': {
                                    '&.Mui-focused fieldset': {
                                        borderColor: isEndpointEditable ? '#1976D2' : '',
                                    },
                                },
                            }}
                            inputProps={{
                                readOnly: !isEndpointEditable,
                            }}
                            placeholder="Output Destination 入力"
                        />
                        <IconButton
                            className={`m-1 cursor-pointer ${isEndpointEditable ? 'bg-[#DAE7F6]' : ''}`}
                            onClick={handleEndpointEditClick}
                        >
                            <img
                                src={isEndpointEditable ? '/icons/editIconActive.svg' : '/icons/editIcon.svg'}
                                className="w-6 h-6"
                            />
                        </IconButton>
                    </div>
                </div>
                <div className="mx-1">
                    <FieldTitle name="Firebase Config" />
                    <div className="flex gap-4 items-center">
                        <TextareaAutosizeCustom
                            register={register('firebaseConfig')}
                            // onChange={(e) => setValue('firebaseConfig', JSON.stringify(e.target.value))}
                            isDisabled={!isFireBaseEditable}
                            maxRows={12}
                            minRows={10}
                            placeholder=""
                            className={classNames('w-[430px]', {
                                'border-[#1976D2]': isFireBaseEditable,
                            })}
                            error={!!errors.firebaseConfig}
                            helperText={
                                typeof errors.firebaseConfig?.message === 'string' ? errors.firebaseConfig.message : ''
                            }
                        />
                        <div className="mt-[-10px] cursor-pointer">
                            <IconButton
                                className={`cursor-pointer ${isFireBaseEditable ? 'bg-[#DAE7F6]' : ''}`}
                                onClick={handleFireBaseEditClick}
                            >
                                <img
                                    src={isFireBaseEditable ? '/icons/editIconActive.svg' : '/icons/editIcon.svg'}
                                    className="w-6 h-6"
                                />
                            </IconButton>
                        </div>
                    </div>
                </div>

                <div className="mx-1">
                    <label
                        className="flex gap-1 items-center my-auto"
                        onChange={() => setValue('disableEndButton', !watch('disableEndButton'))}
                    >
                        <input defaultChecked={watch('disableEndButton')} type="checkbox" className="w-4 h-4" />
                        <span className="text-md laptop:text-xs cursor-pointer">LLM連続対話の終了ボタンを使わない</span>
                    </label>
                </div>
            </div>
        </DialogBase>
    );
}

export default KudenSettingModal;
