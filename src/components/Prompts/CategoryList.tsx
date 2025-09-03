import { Button, Tooltip } from '@mui/material';
import PromptCategoryApi from '@src/common/commonApis/promptCategoriesApi';
import { PromptCategory, PromptCategoryValues } from '@src/types/promptCategory';
import classNames from 'classnames';
import { useState } from 'react';
import { toast } from 'react-toastify';
import CategoryModal from './Modals/CategoryModal';
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined';
import BorderColorOutlinedIcon from '@mui/icons-material/BorderColorOutlined';
import { TEXT_LIMIT } from '@src/common/constants/content';
import { getCharacterCount } from '@src/common/constants/getCharacterCount';
import DeleteConfirmModal from '../Common/Modals/DeleteConfirmModal';
interface Props {
    className?: string;
    items: PromptCategory[];
    onChange: (value: PromptCategory) => void;
    categoryCurrent: PromptCategory | null;
    onRefresh: () => Promise<void>;
    editor?: boolean;
    isTruncate?: boolean;
}

const CategoryList = ({
    className,
    items,
    onChange,
    categoryCurrent,
    onRefresh,
    editor = false,
    isTruncate = true,
}: Props) => {
    const [openConfirmDelete, setOpenConfirmDelete] = useState<boolean>(false);
    const [openModal, setOpenModal] = useState<boolean>(false);

    const handleCreate = async (values: PromptCategoryValues) => {
        if (categoryCurrent) {
            await PromptCategoryApi.update({
                ...categoryCurrent,
                ...values,
            })
                .then(({ data }) => {
                    toast.success(data?.message, { autoClose: 3000 });
                    onRefresh();
                })
                .catch((e) => {
                    toast.error(e, { autoClose: 3000 });
                })
                .finally(() => {
                    setOpenModal(false);
                });
        } else {
            await PromptCategoryApi.create(values)
                .then(({ data }) => {
                    toast.success(data?.message, { autoClose: 3000 });
                    onRefresh();
                })
                .catch((e) => {
                    toast.error(e, { autoClose: 3000 });
                })
                .finally(() => {
                    setOpenModal(false);
                });
        }
    };

    const handleDeleteCategory = async () => {
        await PromptCategoryApi.remove(categoryCurrent?.id)
            .then(({ data }) => {
                toast.success(data?.message, { autoClose: 3000 });
                onChange(null);
                onRefresh();
            })
            .catch((e) => {
                toast.error(e, { autoClose: 3000 });
                console.error(e);
            })
            .finally(() => {
                setOpenConfirmDelete(false);
            });
    };

    return (
        <div className={classNames('', className)}>
            {editor ? (
                <Button
                    onClick={() => {
                        onChange(null);
                        setOpenModal(true);
                    }}
                    variant="outlined"
                    className="w-full h-[40px]"
                >
                    + カテゴリ
                </Button>
            ) : (
                <Button variant="outlined" className="w-full h-[40px]">
                    カテゴリ
                </Button>
            )}
            <div className="mt-[12px] max-h-[600px] overflow-y-scroll scrollbar-thin scrollbar-thumb-blue-500">
                {items?.map((item, index) => (
                    <div
                        key={index}
                        className={classNames(
                            'text-[16px] text-gray-800 cursor-pointer pl-[20px] py-[5px] my-[5px] flex items-center justify-between h-[40px]',
                            categoryCurrent?.id == item?.id ? 'bg-[#eaf1e2]' : 'hover:bg-[#eaf1e2]'
                        )}
                        onClick={() => onChange(item)}
                    >
                        {!getCharacterCount(item?.name, TEXT_LIMIT) && isTruncate ? (
                            <Tooltip title={item?.name} placement="right">
                                <span className="line-clamp-1 w-[220px]">{item?.name}</span>
                            </Tooltip>
                        ) : (
                            <span>{item?.name}</span>
                        )}
                        {editor && (
                            <div className="flex">
                                <BorderColorOutlinedIcon
                                    style={{ fontSize: 18, marginRight: 8 }}
                                    onClick={() => setOpenModal(true)}
                                />
                                <DeleteOutlineOutlinedIcon
                                    style={{ fontSize: 18, marginRight: 8 }}
                                    onClick={() => setOpenConfirmDelete(true)}
                                />
                            </div>
                        )}
                    </div>
                ))}
            </div>
            {openModal && (
                <CategoryModal
                    open={openModal}
                    onClose={() => setOpenModal(false)}
                    onSubmit={handleCreate}
                    category={categoryCurrent}
                />
            )}
            {openConfirmDelete && (
                <DeleteConfirmModal
                    title="ロンプトを削除しますか？"
                    open={openConfirmDelete}
                    onClose={() => setOpenConfirmDelete(false)}
                    onSubmit={() => handleDeleteCategory()}
                />
            )}
        </div>
    );
};

export default CategoryList;
