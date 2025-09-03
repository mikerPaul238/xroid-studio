import React, { useEffect, useState } from 'react';
import { Pagination, PaginationProps } from 'antd';
import { PACKAGE_PAGE_SIZE_DEFAULT } from '@src/constants/pagination';
import { toast } from 'react-toastify';
import { Button } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import PackageTable from '../Partials/TablePackage';
import PackageApi, { ListParams } from '@src/common/commonApis/packageApi';
import { Package } from '../../../types/types';
import PackageModal from '../Modals/PackageModal';
import DeleteConfirmModal from '@src/components/Common/Modals/DeleteConfirmModal';
export type TActionType = 'create' | 'edit';

const PackageTab = () => {
    const [isLoading, setIsLoading] = useState<boolean>(false);

    const [pageCurrent, setPageCurrent] = useState<number>(1);
    const [pageSize, setPageSize] = useState<number>(PACKAGE_PAGE_SIZE_DEFAULT);
    const [total, setTotal] = useState<number>(0);
    const [dataSource, setDataSource] = useState<Package[]>([]);
    const [rowSelected, setRowSelected] = useState<Package | null>(null);
    const [openEditor, setOpenEditor] = useState<boolean>(false);
    const [actionType, setActionType] = useState<TActionType>('create');
    const [openConfirmDelete, setOpenConfirmDelete] = useState<boolean>(false);

    const fetchPackageList = async () => {
        try {
            setIsLoading(true);
            let params: ListParams = {
                page: pageCurrent,
                size: pageSize,
            };

            const response = await PackageApi.getListPackage(params);
            const { items, totalItems, page, size } = response;
            setPageCurrent(page);
            setPageSize(size);
            setTotal(totalItems);
            setDataSource(items);
        } catch (error) {
            toast.error(error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchPackageList();
    }, [pageCurrent, pageSize]);

    const onChangePage: PaginationProps['onChange'] = (page, pageSize) => {
        setPageCurrent(page);
        setPageSize(pageSize);
    };

    const showTotal = (total: number) => `${total}件`;

    const handleDelete = async () => {
        try {
            await PackageApi.remove(rowSelected.id);
            toast.success('削除しました');
        } catch (e) {
            console.log(e);
            toast.error('エラーが発生しました。もう一度お試しください。');
        } finally {
            fetchPackageList();
            setOpenConfirmDelete(false);
        }
    };

    return (
        <div className="w-full px-5">
            <div className="flex justify-between items-center">
                <div className="flex gap-3">
                    <Button
                        startIcon={<AddIcon />}
                        variant="contained"
                        color="primary"
                        className="normal-case"
                        onClick={() => {
                            setRowSelected(null);
                            setActionType('create');
                            setOpenEditor(true);
                        }}
                    >
                        作成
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
            <PackageTable
                dataSource={dataSource}
                setActionType={setActionType}
                onOpenDelete={setOpenConfirmDelete}
                loading={isLoading}
                page={pageCurrent}
                pageSize={pageSize}
                onRow={setRowSelected}
                setOpenEditor={setOpenEditor}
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
                <PackageModal
                    action={actionType}
                    open={openEditor}
                    onClose={() => setOpenEditor(false)}
                    value={rowSelected}
                    models={dataSource}
                    onRefresh={() => {
                        fetchPackageList();
                    }}
                />
            )}

            {openConfirmDelete && (
                <DeleteConfirmModal
                    title="パッケージを削除しますか？"
                    open={openConfirmDelete}
                    onClose={() => setOpenConfirmDelete(false)}
                    onSubmit={() => handleDelete()}
                />
            )}
        </div>
    );
};
export default PackageTab;
