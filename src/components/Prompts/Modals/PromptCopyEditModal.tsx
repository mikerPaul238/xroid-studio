import React, { useEffect, useState } from 'react';
import CategoryList from '../CategoryList';
import { PromptCategory } from '@src/types/promptCategory';
import { toast } from 'react-toastify';
import { sortDataByDate } from '@src/common/sortDataByDate';
import PromptCategoryApi from '@src/common/commonApis/promptCategoriesApi';
import { Prompt, PromptValues, TAction } from '@src/types/prompt';
import PromptEditor from '../PromptEditor';
import PromptApi from '@src/common/commonApis/promptsApi';
import { BlockPrompt, BlockPromptInput } from '@src/types/block';
import { Modal } from 'antd';

type Props = {
    open: boolean;
    onClose: () => void;
    promptCurrent?: Prompt;
    setPromptCurrent?: (value: Prompt) => void;
    onChange: (value: PromptCategory) => void;
    action: TAction;
    onChangeCopyAndSave?: (value: PromptValues) => void;
    block?: BlockPrompt | BlockPromptInput;
};

const PromptCopyEditModal = ({
    open,
    onClose,
    promptCurrent,
    setPromptCurrent,
    onChange,
    action,
    onChangeCopyAndSave,
    block,
}: Props) => {
    const [categoryList, setCategoryList] = useState<PromptCategory[]>([]);
    const [categoryCurrent, setCategoryCurrent] = useState<PromptCategory>(null);

    const fetchPromptCategories = async () => {
        await PromptCategoryApi.getAll()
            .then(({ data }) => {
                if (data?.data.length > 0) {
                    const sortedData = sortDataByDate(data.data);
                    setCategoryList(sortedData);
                    setCategoryCurrent(sortedData[0]);
                } else {
                    setCategoryCurrent(null);
                }
            })
            .catch((e) => {
                toast.error(e, { autoClose: 3000 });
                console.error(e);
            });
    };

    useEffect(() => {
        fetchPromptCategories();
    }, []);

    useEffect(() => {
        if (action === 'copyAndSave') {
            onChange(categoryCurrent);
        }
    }, [categoryCurrent]);

    const handleUpdatePrompt = async (values: PromptValues) => {
        let newPromptValues = {
            ...values,
            promptCategoryId: categoryCurrent?.id,
        };
        await PromptApi.copy(newPromptValues)
            .then(({ data }) => {
                onChange(categoryCurrent);
                setPromptCurrent(data?.data);
                toast.success(data?.message, { autoClose: 3000 });
            })
            .catch((e) => {
                toast.error(e, { autoClose: 3000 });
                console.error(e);
            })
            .finally(() => {
                onClose();
            });
    };

    return (
        <Modal centered open={open} onCancel={onClose} footer={null} width={800}>
            <div className="container w-full h-[500px] px-[10px] overflow-y-scroll scrollbar-thin scrollbar-thumb-blue-500">
                <div className="grid grid-cols-8 gap-[30px]">
                    <CategoryList
                        items={categoryList}
                        categoryCurrent={categoryCurrent}
                        onChange={setCategoryCurrent}
                        onRefresh={fetchPromptCategories}
                        className="col-span-3 flex flex-col"
                        isTruncate={false}
                    />
                    <PromptEditor
                        block={block}
                        action={action}
                        className="col-span-5 items-center"
                        category={categoryCurrent}
                        prompt={promptCurrent}
                        onSubmit={action === 'copyAndSave' ? onChangeCopyAndSave : handleUpdatePrompt}
                    />
                </div>
            </div>
        </Modal>
    );
};

export default PromptCopyEditModal;
