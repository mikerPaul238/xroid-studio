import React, { useEffect, useState } from 'react';
import { Pagination, PaginationProps } from 'antd';
import { PLAN_PAGE_SIZE_DEFAULT } from '@src/constants/pagination';
import { toast } from 'react-toastify';
import { Button } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import PlanTable from '../Partials/TablePlan';
import { ListParams } from '@src/common/commonApis/packageApi';
import { Package, Plan } from '../../../types/types';
import DeleteConfirmModal from '@src/components/Common/Modals/DeleteConfirmModal';
import PlanApi from '@src/common/commonApis/planApi';
import PlanModal from '../Modals/PlanModal';
export type TActionType = 'create' | 'edit';

const PlanTab = () => {
    const [isLoading, setIsLoading] = useState<boolean>(false);

    const [pageCurrent, setPageCurrent] = useState<number>(1);
    const [pageSize, setPageSize] = useState<number>(PLAN_PAGE_SIZE_DEFAULT);
    const [total, setTotal] = useState<number>(0);
    const [dataSource, setDataSource] = useState<Plan[]>([]);
    const [rowSelected, setRowSelected] = useState<Plan | null>(null);
    const [openEditor, setOpenEditor] = useState<boolean>(false);
    const [actionType, setActionType] = useState<TActionType>('create');
    const [openConfirmDelete, setOpenConfirmDelete] = useState<boolean>(false);

    const fetchPlanList = async () => {
        try {
            setIsLoading(true);
            let params: ListParams = {
                page: pageCurrent,
                size: pageSize,
            };

            const response = await PlanApi.getList(params);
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
        fetchPlanList();
    }, [pageCurrent, pageSize]);

    const onChangePage: PaginationProps['onChange'] = (page, pageSize) => {
        setPageCurrent(page);
        setPageSize(pageSize);
    };

    const showTotal = (total: number) => `${total}件`;

    const handleDelete = async () => {
        try {
            await PlanApi.remove(rowSelected.id);
            toast.success('削除しました');
        } catch (e) {
            console.log(e);
            toast.error('エラーが発生しました。もう一度お試しください。');
        } finally {
            fetchPlanList();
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
            <PlanTable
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
                <PlanModal
                    action={actionType}
                    open={openEditor}
                    onClose={() => setOpenEditor(false)}
                    value={rowSelected}
                    onRefresh={() => {
                        fetchPlanList();
                    }}
                />
            )}

            {openConfirmDelete && (
                <DeleteConfirmModal
                    title="プランを削除しますか？"
                    open={openConfirmDelete}
                    onClose={() => setOpenConfirmDelete(false)}
                    onSubmit={() => handleDelete()}
                />
            )}
        </div>
    );
};
export default PlanTab;
