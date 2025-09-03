import CategoryList from '../CategoryList';
import { useEffect, useState } from 'react';
import { PromptCategory } from '@src/types/promptCategory';
import { toast } from 'react-toastify';
import PromptCategoryApi from '@src/common/commonApis/promptCategoriesApi';
import { OWNER_ID } from 'common/ownerId';
import PromptList from '../PromptList';
import { Prompt, PromptValues } from '@src/types/prompt';
import PromptEditor from '../PromptEditor';
import { sortDataByDate } from '@src/common/sortDataByDate';
import PromptApi from '@src/common/commonApis/promptsApi';
import BlockLeft from '../Partials/BlockLeft';
import { Modal } from 'antd';

type Props = {
    open: boolean;
    onClose: () => void;
    onEdit: () => void;
    promptCurrent?: Prompt;
    setPromptCurrent?: (value: Prompt) => void;
};

const PromptTemplateModal = ({ open, onClose, onEdit, promptCurrent, setPromptCurrent }: Props) => {
    const [categoryList, setCategoryList] = useState<PromptCategory[]>([]);
    const [categoryCurrent, setCategoryCurrent] = useState<PromptCategory>(null);

    const onChangePromptCategory = (name: PromptCategory | null) => {
        setCategoryCurrent(name);
    };

    const fetchPromptCategoriesAdmin = async () => {
        await PromptCategoryApi.getAllAdmin(OWNER_ID)
            .then(({ data }) => {
                setCategoryList(sortDataByDate(data?.data));
            })
            .catch((e) => {
                toast.error(e, { autoClose: 3000 });
                console.error(e);
            });
    };

    useEffect(() => {
        fetchPromptCategoriesAdmin();
        setPromptCurrent(null);
    }, []);

    const handleCopy = async () => {
        if (categoryCurrent) {
            const params = {
                ...promptCurrent,
                promptCategoryId: categoryCurrent.id,
            } as PromptValues;
            await PromptApi.copy(params)
                .then(({ data }) => {
                    toast.success(data?.message, { autoClose: 3000 });
                })
                .catch((e) => {
                    toast.error(e, { autoClose: 3000 });
                })
                .finally(() => {
                    onClose();
                });
        }
    };

    return (
        <Modal centered open={open} onCancel={onClose} footer={null} width={1200}>
            <div className="container w-full desktop:max-w-[1200px] max-w-[1200px] h-[500px] overflow-y-scroll scrollbar-thin scrollbar-thumb-blue-500">
                <div className="grid grid-cols-10 gap-4">
                    <CategoryList
                        items={categoryList}
                        categoryCurrent={categoryCurrent}
                        onChange={onChangePromptCategory}
                        onRefresh={fetchPromptCategoriesAdmin}
                        className="col-span-2 flex flex-col"
                    />
                    <PromptList
                        items={categoryCurrent?.prompts || []}
                        promptCurrent={promptCurrent}
                        categoryCurrent={categoryCurrent}
                        onChange={setPromptCurrent}
                        onRefresh={fetchPromptCategoriesAdmin}
                        className="col-span-2"
                    />
                    <PromptEditor
                        action="template"
                        className="col-span-4"
                        category={categoryCurrent}
                        prompt={promptCurrent}
                        onSave={handleCopy}
                        onEdit={onEdit}
                    />
                    <div className="col-span-2">
                        <div className="flex flex-col items-center">
                            <span className="font-bold text-[20px]">Created by</span>
                            <BlockLeft className="cursor-not-allowed pointer-events-none" />
                        </div>
                    </div>
                </div>
            </div>
        </Modal>
    );
};

export default PromptTemplateModal;
