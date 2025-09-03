import React, { useEffect, useMemo, useState } from 'react';
import { Button } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { toast } from 'react-toastify';
import { Input, Pagination, PaginationProps, Select } from 'antd';
import TagTable from './Partials/TagTable';
import { Category } from '@src/types/types';
import { CATEGORY_PAGE_SIZE_DEFAULT } from '@src/constants/pagination';
import CategoryModal from './Modals/CategoryModal';
import EditorModal from './Modals/EditorModal';
import { useCategories } from '@src/hooks/useCategories';
import { deleteCategories } from '@src/common/commonApis/categoriesApi';
import DeleteConfirmModal from '../Common/Modals/DeleteConfirmModal';

export type TActionType = 'create' | 'edit' | 'rootCreate' | 'rootEdit';

function Categories() {
    const { categories, loading } = useCategories();

    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [openEditor, setOpenEditor] = useState<boolean>(false);

    const [pageCurrent, setPageCurrent] = useState<number>(1);
    const [pageSize, setPageSize] = useState<number>(CATEGORY_PAGE_SIZE_DEFAULT);
    const [total, setTotal] = useState<number>(0);
    const [dataSource, setDataSource] = useState<Category[]>([]);
    const [rowSelected, setRowSelected] = useState<Category | null>(null);
    const [keyword, setKeyword] = useState<string>('');
    const [category, setCategory] = useState<Category>(null);
    const [status, setStatus] = useState<string>(null);
    const [openConfirmDelete, setOpenConfirmDelete] = useState<boolean>(false);
    const [openCategoryRoot, setOpenCategoryRoot] = useState<boolean>(false);

    const [actionType, setActionType] = useState<TActionType>('create');

    const showTotal = (total: number) => `${total}件`;

    const onChangePage: PaginationProps['onChange'] = (page, pageSize) => {
        setPageCurrent(page);
        setPageSize(pageSize);
    };

    const handleSearch = () => {
        const newCategories = categories
            // .filter((item) => {
            //     if (category?.id){
            //         return item.id === category.id;

            //     } 
            //     if (keyword) return item.name.includes(keyword);
            //     return true;
            // })
            .map((item) => {
                return {
                    ...item,
                    parentName: getParentName(item.parentId, categories),
                };
            });
        setDataSource(newCategories);
        setTotal(newCategories.length);
    };

    const handleReset = () => {
        setKeyword('');
        setCategory(null);
        const newCategories = categories.map((item) => {
            return {
                ...item,
                parentName: getParentName(item.parentId, categories),
            };
        });
        setDataSource(newCategories);
        setTotal(newCategories.length);
    };

    const getParentName = (id: string, categories: Category[]) => {
        const reuslt = categories.find((item) => item.id === id);
        return reuslt?.name ?? '';
    };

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

    useEffect(() => {
        if (categories) {
            const newCategories = categories.map((item) => {
                return {
                    ...item,
                    parentName: getParentName(item.parentId, categories),
                };
            });
            setDataSource(newCategories);
            setTotal(newCategories.length);
        }
    }, [categories, loading]);

    const rootOptions = useMemo(() => {
        let result = [];
        if (categories) {
            result = categories
                .filter((item) => !item.parentId)
                .map((item) => {
                    return {
                        value: item.id,
                        label: item.name,
                    };
                });
            return result;
        }
    }, [categories, loading]);

    return (
        <div className="flex flex-col px-5">
            <>
                <h3 className="mb-5">タグ一覧</h3>
                <div className="flex justify-center gap-5 ">
                    <Input
                        className="w-[300px]"
                        size="large"
                        placeholder="タイトルを入力してください"
                        value={keyword}
                        onChange={(e) => setKeyword(e.target.value.trim())}
                        allowClear
                    />
                    <Select
                        className="w-[250px]"
                        size="large"
                        value={category}
                        onChange={setCategory}
                        options={rootOptions}
                        placeholder="カテゴリーを選択してください"
                        allowClear
                    ></Select>
                </div>
                <div className="flex justify-center gap-5 mt-[15px]">
                    <Button
                        variant="contained"
                        color="primary"
                        className="normal-case w-[120px] "
                        onClick={handleSearch}
                    >
                        検索
                    </Button>
                    <Button variant="contained" color="inherit" className="normal-case w-[120px]" onClick={handleReset}>
                        リセット
                    </Button>
                </div>
            </>
            <div className="flex justify-between items-center pb-2">
                <div className="flex gap-3">
                    <Button
                        variant="contained"
                        startIcon={<AddIcon />}
                        color="primary"
                        className="w-fit"
                        onClick={() => {
                            setActionType('create');
                            setRowSelected(null);
                            setOpenEditor(true);
                        }}
                    >
                        作成
                    </Button>
                    <Button
                        variant="contained"
                        color="success"
                        className="w-fit"
                        onClick={() => setOpenCategoryRoot(true)}
                    >
                        カテゴリ管理
                    </Button>
                </div>
                <Pagination
                    className="mt-[16px]"
                    current={pageCurrent}
                    onChange={onChangePage}
                    total={total}
                    pageSize={pageSize}
                    showTotal={showTotal}
                />
            </div>
            <TagTable
                dataSource={dataSource}
                loading={isLoading || loading}
                page={pageCurrent}
                pageSize={pageSize}
                onOpenEditor={(value) => {
                    setActionType('edit');
                    setOpenEditor(value);
                }}
                onOpenDelete={setOpenConfirmDelete}
                onRow={setRowSelected}
            />
            <div className="flex justify-end pb-2">
                <Pagination
                    className="my-[10px]"
                    current={pageCurrent}
                    onChange={onChangePage}
                    total={total}
                    pageSize={pageSize}
                />
            </div>
            {openEditor && (
                <EditorModal
                    value={rowSelected}
                    open={openEditor}
                    onClose={() => {
                        setOpenEditor(false);
                    }}
                    onRefresh={() => {}}
                    action={actionType}
                    rootOptions={rootOptions}
                />
            )}
            {openCategoryRoot && <CategoryModal open={openCategoryRoot} onCancel={() => setOpenCategoryRoot(false)} />}
            {openConfirmDelete && (
                <DeleteConfirmModal
                    open={openConfirmDelete}
                    title={`${rowSelected.name}のタグを削除しますか？`}
                    onClose={() => setOpenConfirmDelete(false)}
                    onSubmit={() => handleDeleteCategory(rowSelected?.id)}
                />
            )}
        </div>
    );
}

export default Categories;
