import React, { useEffect, useMemo, useState } from 'react';
import { Input, Pagination, PaginationProps, Select } from 'antd';
import { INQUIRY_PAGE_SIZE_DEFAULT } from '@src/constants/pagination';
import InquiryTable from './Partials/Table';
import { Inquiry } from '@src/types/types';
import { toast } from 'react-toastify';
import { Button } from '@mui/material';
import InquiryApi, { ListParams } from '@src/common/commonApis/inquiryApi';
import { INQUIRY_TYPES } from '@src/constants/inquiry';
import MemoModal from './Modals/MemoModal';

const InquiryAdmin = () => {
    const [isLoading, setIsLoading] = useState<boolean>(false);

    const [pageCurrent, setPageCurrent] = useState<number>(1);
    const [pageSize, setPageSize] = useState<number>(INQUIRY_PAGE_SIZE_DEFAULT);
    const [total, setTotal] = useState<number>(0);
    const [dataSource, setDataSource] = useState<Inquiry[]>([]);
    const [keyword, setKeyword] = useState<string>('');
    const [type, setType] = useState<string>(null);
    const [rowSelected, setRowSelected] = useState<Inquiry | null>(null);
    const [isEditModal, setIsEditModal] = useState<boolean>(false);

    const handleReset = async () => {
        setKeyword('');
        setType(null);
        try {
            setIsLoading(true);
            const response = await InquiryApi.getList({});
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
            if (type) params.type = type;

            const response = await InquiryApi.getList(params);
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
            if (type) params.type = type;

            const response = await InquiryApi.getList(params);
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

    const inquiryOptions = useMemo(() => {
        return INQUIRY_TYPES.filter((item) => item.value);
    }, [INQUIRY_TYPES]);

    return (
        <div className="w-full px-5">
            <h3>サポート一覧</h3>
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
                    value={type}
                    size="large"
                    className="w-[250px]"
                    onChange={setType}
                    options={inquiryOptions}
                    placeholder="カテゴリを選択してください"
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
                <div className="flex gap-3"></div>
                <Pagination
                    className="mt-[16px]"
                    current={pageCurrent}
                    onChange={onChangePage}
                    total={total}
                    pageSize={pageSize}
                    showTotal={showTotal}
                />
            </div>
            <InquiryTable
                dataSource={dataSource}
                loading={isLoading}
                page={pageCurrent}
                pageSize={pageSize}
                onRow={setRowSelected}
                setIsEditModal={setIsEditModal}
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
            {rowSelected && (
                <MemoModal
                    open={isEditModal}
                    onClose={() => setIsEditModal(false)}
                    record={rowSelected}
                    fetchStudioList={fetchStudioList}
                />
            )}
        </div>
    );
};
export default InquiryAdmin;
