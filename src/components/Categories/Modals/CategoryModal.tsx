import { Modal } from 'antd';
import React, { useEffect, useState } from 'react';
import CategoryTable from '../Partials/CategoryTable';
import { CATEGORY_PAGE_SIZE_DEFAULT } from '@src/constants/pagination';
import { Category } from '@src/types/types';
import { Button } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { useCategories } from '@src/hooks/useCategories';
import EditorModal from './EditorModal';
import { TActionType } from '..';
import DeleteConfirmModal from '@src/components/Common/Modals/DeleteConfirmModal';
import { deleteCategories } from '@src/common/commonApis/categoriesApi';
import { toast } from 'react-toastify';

type CategoryModalProps = {
    open: boolean;
    onCancel: () => void;
};

const CategoryModal: React.FC<CategoryModalProps> = ({ open, onCancel }) => {
    const { categories, loading } = useCategories();

    const [pageCurrent, setPageCurrent] = useState<number>(1);
    const [pageSize, setPageSize] = useState<number>(CATEGORY_PAGE_SIZE_DEFAULT);
    const [total, setTotal] = useState<number>(0);
    const [dataSource, setDataSource] = useState<Category[]>([]);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [openEditor, setOpenEditor] = useState<boolean>(false);
    const [actionType, setActionType] = useState<TActionType>('create');
    const [openConfirmDelete, setOpenConfirmDelete] = useState<boolean>(false);
    const [rowSelected, setRowSelected] = useState<Category | null>(null);

    useEffect(() => {
        if (categories) {
            const newCategories = categories.filter((item: Category) => !item.parentId);
            setDataSource(newCategories);
            setTotal(newCategories.length);
        }
    }, [categories, loading]);

    const handleDeleteCategory = async (id: string) => {
        try {
            await deleteCategories(id);
            toast.success('カテゴリーを削除しました。');
        } catch (e) {
            toast.error('カテゴリーが削除できていません。');
        } finally {
            setOpenConfirmDelete(false);
            setRowSelected(null);
        }
    };

    return (
        <Modal centered open={open} onCancel={onCancel} footer={null} title="カテゴリー一覧" width={700}>
            <div className="flex justify-between items-center pb-2">
                <div className="flex gap-3">
                    <Button
                        variant="contained"
                        startIcon={<AddIcon />}
                        color="primary"
                        className="w-fit"
                        onClick={() => {
                            setActionType('rootCreate');
                            setRowSelected(null);
                            setOpenEditor(true);
                        }}
                    >
                        作成
                    </Button>
                </div>
                <div>{total}件</div>
            </div>
            <CategoryTable
                dataSource={dataSource}
                loading={isLoading}
                page={pageCurrent}
                pageSize={pageSize}
                onOpenEditor={(value) => {
                    setActionType('rootEdit');
                    setOpenEditor(value);
                }}
                onOpenDelete={setOpenConfirmDelete}
                onRow={setRowSelected}
            />
            {openEditor && (
                <EditorModal
                    value={rowSelected}
                    open={openEditor}
                    onClose={() => {
                        setOpenEditor(false);
                    }}
                    onRefresh={() => {}}
                    action={actionType}
                    root
                />
            )}
            {openConfirmDelete && (
                <DeleteConfirmModal
                    open={openConfirmDelete}
                    title={`${rowSelected.name}のカテゴリーを削除しますか？`}
                    onClose={() => setOpenConfirmDelete(false)}
                    onSubmit={() => handleDeleteCategory(rowSelected?.id)}
                />
            )}
        </Modal>
    );
};

export default CategoryModal;
