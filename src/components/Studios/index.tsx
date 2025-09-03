import React, { useEffect, useMemo, useState } from 'react';
import { Input, Pagination, PaginationProps, Select } from 'antd';
import { STUDIO_PAGE_SIZE_DEFAULT } from '@src/constants/pagination';
import StudioTable from './Partials/Table';
import { Studio } from '@src/types/types';
import { toast } from 'react-toastify';
import StudioModal from './Modals/EditModal';
import StudioApi, { ListParams } from '@src/common/commonApis/studioApi';
import { PLAN_TYPES } from '@src/constants/plan';
import { CssTextField } from '../custom/CssTextField';
import { Button } from '@mui/material';
import { getPlanName } from '@src/utils/studio';
import InviteModal from './Modals/InviteModal';
import SetCubeModal from './Modals/SetCubeModal';
import AddIcon from '@mui/icons-material/Add';

const Users = () => {
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [openEditor, setOpenEditor] = useState<boolean>(false);
    const [openDetail, setOpenDetail] = useState<boolean>(false);
    const [openInvite, setOpenInvite] = useState<boolean>(false);
    const [openSetCube, setOpenSetCube] = useState<boolean>(false);

    const [pageCurrent, setPageCurrent] = useState<number>(1);
    const [pageSize, setPageSize] = useState<number>(STUDIO_PAGE_SIZE_DEFAULT);
    const [total, setTotal] = useState<number>(0);
    const [dataSource, setDataSource] = useState<Studio[]>([]);
    const [rowSelected, setRowSelected] = useState<Studio | null>(null);
    const [keyword, setKeyword] = useState<string>('');
    const [plan, setPlan] = useState<string>(null);

    const handleReset = async () => {
        setKeyword('');
        setPlan(null);
        try {
            setIsLoading(true);
            const response = await StudioApi.getList({});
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

    const handleSearch = async () => {
        try {
            setIsLoading(true);
            let params: ListParams = {
                page: 1,
                size: pageSize,
            };

            if (keyword.trim()) params.keyword = keyword.trim();
            if (plan) params.plan = plan;

            const response = await StudioApi.getList(params);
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

    const fetchStudioList = async () => {
        try {
            setIsLoading(true);
            let params: ListParams = {
                page: pageCurrent,
                size: pageSize,
            };

            if (keyword.trim()) params.keyword = keyword.trim();
            if (plan) params.plan = plan;

            const response = await StudioApi.getList(params);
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
        fetchStudioList();
    }, [pageCurrent, pageSize]);

    const onChangePage: PaginationProps['onChange'] = (page, pageSize) => {
        setPageCurrent(page);
        setPageSize(pageSize);
    };

    const showTotal = (total: number) => `${total}件`;

    const planOptions = useMemo(() => {
        const plans = Object.keys(PLAN_TYPES).map((key) => ({
            value: PLAN_TYPES[key],
            label: getPlanName(PLAN_TYPES[key]),
        }));
        return plans;
    }, []);

    return (
        <div className="w-full px-5">
            <h3>スタジオ一覧</h3>
            <div className="flex justify-center gap-5 ">
                <Input
                    className="w-[350px]"
                    size="large"
                    placeholder="メールアドレスを入力してください"
                    value={keyword}
                    onChange={(e) => setKeyword(e.target.value.trim())}
                    allowClear
                />
                <Select
                    value={plan}
                    size="large"
                    className="w-[250px]"
                    onChange={setPlan}
                    options={planOptions}
                    placeholder="プランを選択してください"
                    allowClear
                />
            </div>
            <div className="flex justify-center gap-5 mt-[15px]">
                <Button variant="contained" color="primary" className="normal-case w-[120px] " onClick={handleSearch}>
                    検索
                </Button>
                <Button variant="contained" color="inherit" className="normal-case w-[120px]" onClick={handleReset}>
                    リセット
                </Button>
            </div>
            <div className="flex justify-between items-center pb-2">
                <div className="flex gap-3">
                    <Button
                        startIcon={<AddIcon />}
                        variant="contained"
                        color="primary"
                        className="normal-case"
                        onClick={() => {
                            setRowSelected(null);
                            setOpenInvite(true);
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
            <StudioTable
                dataSource={dataSource}
                loading={isLoading}
                page={pageCurrent}
                pageSize={pageSize}
                onOpenEditor={setOpenEditor}
                onOpenDetail={setOpenDetail}
                onOpenSetCube={setOpenSetCube}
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
            <StudioModal
                open={openEditor}
                onCancel={() => setOpenEditor(false)}
                value={rowSelected}
                onRefresh={fetchStudioList}
            />
            <InviteModal
                open={openInvite}
                onCancel={() => setOpenInvite(false)}
                value={rowSelected}
                onRefresh={fetchStudioList}
            />
            <SetCubeModal
                open={openSetCube}
                onCancel={() => setOpenSetCube(false)}
                value={rowSelected}
                onRefresh={fetchStudioList}
            />
        </div>
    );
};
export default Users;
