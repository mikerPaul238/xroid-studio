'use client';
import { FormControlLabel } from '@mui/material';
import CustomizedSwitch from '@src/components/base/CustomizedSwitch';
import React, { useEffect, useMemo, useState } from 'react';
import { toast } from 'react-toastify';
import CategoryList from './CategoryList';
import PromptList from './PromptList';
import PromptEditor from './PromptEditor';
import PromptCategoryApi from '@src/common/commonApis/promptCategoriesApi';
import PromptApi from '@src/common/commonApis/promptsApi';
import { PromptCategory } from '@src/types/promptCategory';
import { Prompt, PromptValues, TAction } from '@src/types/prompt';
import BlockLeft from './Partials/BlockLeft';
import { sortDataByDate } from '@src/common/sortDataByDate';
import PromptTemplateModal from './Modals/PromptTemplateModal';
import PromptCopyEditModal from './Modals/PromptCopyEditModal';
import classNames from 'classnames';
import { PLAN_TYPES } from '@src/constants/plan';
import { useAppSelector } from '@src/redux/store';
import DeleteConfirmModal from '../Common/Modals/DeleteConfirmModal';

interface Props {
    action?: TAction;
    onSelect?: (value: Prompt) => void;
}

const Prompts = ({ action = 'editor', onSelect }: Props) => {
    const studio = useAppSelector((state) => state.studioReducer.studio);
    const [openConfirmDelete, setOpenConfirmDelete] = useState<boolean>(false);
    const [categoryList, setCategoryList] = useState<PromptCategory[]>([]);
    const [categoryCurrent, setCategoryCurrent] = useState<PromptCategory>(null);
    const [promptCurrent, setPromptCurrent] = useState<Prompt>(null);
    const [displayPromptEditor, setDisplayPromptEditor] = useState<boolean>(false);
    const [isDisableBtn, setIsDisableBtn] = useState<boolean>(true);
    const [openTemplateModal, setOpenTemplateModal] = useState<boolean>(false);
    const [openCopyEditModal, setOpenCopyEditModal] = useState<boolean>(false);

    const isSuperAdmin = useMemo(() => {
        return [PLAN_TYPES.ADMIN].includes(studio?.plan);
    }, [studio]);

    const fetchPromptCategories = async () => {
        await PromptCategoryApi.getAll()
            .then(({ data }) => {
                if (data?.data?.length) {
                    let sortPromptCategories = sortDataByDate(data.data);
                    setCategoryList(sortPromptCategories);
                    if (categoryCurrent) {
                        let newCategoryCurrent = data.data.find((item) => item.id === categoryCurrent?.id);
                        newCategoryCurrent.prompts = sortDataByDate(newCategoryCurrent.prompts);
                        setCategoryCurrent(newCategoryCurrent);
                    }
                }
            })
            .catch((e) => {
                toast.error(e, { autoClose: 3000 });
                console.error(e);
            });
    };

    useEffect(() => {
        fetchPromptCategories();
    }, [openTemplateModal, openCopyEditModal, setOpenTemplateModal]);

    const handleResetPrompt = () => {
        setDisplayPromptEditor(false);
        setIsDisableBtn(false);
        setPromptCurrent(null);
    };

    const onChangeShare = async () => {
        await PromptApi.share(promptCurrent?.id)
            .then(({ data }) => {
                setPromptCurrent((prevPrompt) => {
                    if (prevPrompt) {
                        return {
                            ...prevPrompt,
                            isShare: !prevPrompt.isShare,
                        };
                    }
                    return prevPrompt;
                });
                fetchPromptCategories();
            })
            .catch((e) => {
                toast.error(e, { autoClose: 3000 });
                console.error(e);
            });
    };

    const handleDeletePrompt = async () => {
        await PromptApi.remove(promptCurrent?.id)
            .then(({ data }) => {
                toast.success(data?.message, { autoClose: 3000 });
                setPromptCurrent(null);
                fetchPromptCategories();
            })
            .catch((e) => {
                toast.error(e, { autoClose: 3000 });
                console.error(e);
            })
            .finally(() => {
                setOpenConfirmDelete(false);
            });
    };

    const handleUpdatePrompt = async (values: PromptValues) => {
        if (promptCurrent) {
            await PromptApi.update(values)
                .then(({ data }) => {
                    setPromptCurrent(data?.data);
                    toast.success(data?.message, { autoClose: 3000 });
                    fetchPromptCategories();
                })
                .catch((e) => {
                    toast.error(e, { autoClose: 3000 });
                });
        } else {
            let newCategoryValues = {
                ...values,
                promptCategoryId: categoryCurrent?.id,
            };
            await PromptApi.create(newCategoryValues)
                .then(({ data }) => {
                    setPromptCurrent(data?.data);
                    toast.success(data?.message, { autoClose: 3000 });
                    fetchPromptCategories();
                })
                .catch((e) => {
                    toast.error(e, { autoClose: 3000 });
                    console.error(e);
                });
        }
    };

    const onChangePromptCategory = (name: PromptCategory | null) => {
        if (name) {
            setDisplayPromptEditor(true);
            setIsDisableBtn(true);
        }
        setCategoryCurrent(name);
        setPromptCurrent(null);
    };

    const handleOpenCopyEditModal = () => {
        setOpenCopyEditModal(true);
        setOpenTemplateModal(false);
    };

    return (
        <div className="flex flex-col w-full px-[30px] py-[20px]">
            <div className="w-full flex justify-end">
                <div className="flex">
                    {isSuperAdmin && (
                        <FormControlLabel
                            labelPlacement="start"
                            className={'flex gap-3 text-[16px] font-bold'}
                            disabled={!promptCurrent}
                            control={
                                <CustomizedSwitch
                                    checked={promptCurrent ? promptCurrent?.isShare : false}
                                    onChange={() => onChangeShare()}
                                />
                            }
                            label="シァア"
                        />
                    )}
                </div>
            </div>
            <div
                className={classNames('container w-full h-full', {
                    'desktop:max-w-[1200px] max-w-[1000px]': action !== 'select',
                })}
            >
                <div className="grid grid-cols-8 gap-4">
                    <CategoryList
                        editor
                        items={categoryList}
                        categoryCurrent={categoryCurrent}
                        onChange={onChangePromptCategory}
                        onRefresh={fetchPromptCategories}
                        className="col-span-2 flex flex-col"
                    />
                    <PromptList
                        editor
                        isSuperAdmin={isSuperAdmin}
                        isDisableBtn={isDisableBtn}
                        onOpenPromptEditor={setDisplayPromptEditor}
                        onChangeDisableBtn={setIsDisableBtn}
                        items={sortDataByDate(categoryCurrent?.prompts || [])}
                        promptCurrent={promptCurrent}
                        categoryCurrent={categoryCurrent}
                        onChange={setPromptCurrent}
                        onRefresh={fetchPromptCategories}
                        className="col-span-2"
                    />
                    {displayPromptEditor && categoryCurrent && (
                        <PromptEditor
                            action={action}
                            className="col-span-4"
                            category={categoryCurrent}
                            prompt={promptCurrent}
                            onReset={handleResetPrompt}
                            onDelete={() => setOpenConfirmDelete(true)}
                            onSubmit={handleUpdatePrompt}
                            onSelect={onSelect}
                        />
                    )}
                </div>
            </div>
            {action !== 'select' && (
                <BlockLeft
                    className="fixed left-[290px] bottom-[20px] w-[100px] grid grid-cols-7 gap-4 items-center"
                    onOpen={setOpenTemplateModal}
                />
            )}
            {openConfirmDelete && (
                <DeleteConfirmModal
                    title="ロンプトを削除しますか？"
                    open={openConfirmDelete}
                    onClose={() => setOpenConfirmDelete(false)}
                    onSubmit={() => handleDeletePrompt()}
                />
            )}
            {openTemplateModal && (
                <PromptTemplateModal
                    onEdit={handleOpenCopyEditModal}
                    open={openTemplateModal}
                    onClose={() => setOpenTemplateModal(false)}
                    promptCurrent={promptCurrent}
                    setPromptCurrent={setPromptCurrent}
                />
            )}
            {openCopyEditModal && (
                <PromptCopyEditModal
                    action="copy"
                    open={openCopyEditModal}
                    onClose={() => setOpenCopyEditModal(false)}
                    promptCurrent={promptCurrent}
                    setPromptCurrent={setPromptCurrent}
                    onChange={onChangePromptCategory}
                />
            )}
        </div>
    );
};

export default Prompts;
