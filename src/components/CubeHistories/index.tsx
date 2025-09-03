import CubeHistoryApi from '@src/common/commonApis/cubeTransectionApi';
import React, { useEffect, useMemo, useState } from 'react';
import { toast } from 'react-toastify';
import CubeHistoryTable from './Partials/Table';
import { Form, Pagination, Select } from 'antd';
import { Button } from '@mui/material';
import { PaginationProps } from 'antd/lib';
import { CubeHistory } from '@src/types/types';
import DetailModal from './Partials/Models/DetailModal';
import { DatePicker } from 'antd';
import moment from 'moment';
import dayjs from 'dayjs';
import {
    CUBE_TRANSACTION_TYPE,
    getProviderLabel,
    getTransactionLabel,
    PROVIDER_TYPE,
} from '@src/constants/cubeHistory';
import { useAppSelector } from '@src/redux/store';
import { PLAN_TYPES } from '@src/constants/plan';

const { RangePicker } = DatePicker;
const dateFormat = 'YYYY/MM/DD';

export interface ListParamsCubeHistory {
    page?: number;
    size?: number;
    keyword?: string;
    startDate?: string;
    endDate?: string;
    type?: string;
    provider?: string;
}

const CubeHistoryList = () => {
    const [isLoading, setIsLoading] = useState(false);
    const [pageCurrent, setPageCurrent] = useState<number>(1);
    const [pageSize, setPageSize] = useState<number>(20);
    const [total, setTotal] = useState<number>(0);
    const [dataSource, setDataSource] = useState<CubeHistory[]>([]);
    const [rowSelected, setRowSelected] = useState<CubeHistory | null>(null);
    const [openDetail, setOpenDetail] = useState<boolean>(false);
    const [keyword, setKeyword] = useState<string>('');
    const [type, setType] = useState(null);
    const [provider, setProvider] = useState('');
    const [date, setDate] = useState({
        startDate: null,
        endDate: null,
    });

    const studio = useAppSelector((state) => state.studioReducer.studio);

    const [form] = Form.useForm();

    const handleReset = async () => {
        setKeyword('');
        setType(null);
        setProvider('');
        setDate({
            startDate: null,
            endDate: null,
        });
        form.resetFields();
        let params: ListParamsCubeHistory = {
            page: 1,
            size: 20,
        };
        try {
            setIsLoading(true);
            const response = await CubeHistoryApi.getList(params);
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
            let params: ListParamsCubeHistory = {
                page: 1,
                size: pageSize,
            };

            if (keyword.trim()) params.keyword = keyword.trim();

            if (date.startDate || date.endDate) {
                params.startDate = date.startDate;
                params.endDate = date.endDate;
            }

            if (type) params.type = type;
            if (provider) params.provider = provider;

            const response = await CubeHistoryApi.getList(params);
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

    const getData = async () => {
        try {
            setIsLoading(true);
            let params: ListParamsCubeHistory = {
                page: pageCurrent,
                size: pageSize,
            };

            const response = await CubeHistoryApi.getList(params);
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

    const handleChangeDate = (values) => {
        if (values) {
            const startDate = dayjs(values[0]).format(dateFormat);
            const endDate = dayjs(values[1]).format(dateFormat);
            setDate({
                startDate,
                endDate,
            });
            console.log(startDate, endDate);
        }
    };

    const typeOptions = useMemo(() => {
        return Object.values(CUBE_TRANSACTION_TYPE).map((value) => {
            return {
                value: value,
                label: getTransactionLabel(value),
            };
        });
    }, [CUBE_TRANSACTION_TYPE]);

    const providerOptions = useMemo(() => {
        const options = Object.values(PROVIDER_TYPE).map((value) => {
            return {
                value: value,
                label: getProviderLabel(value),
            };
        });
        return [
            {
                value: '',
                label: 'すべて履歴',
            },
            ...options,
        ];
    }, [PROVIDER_TYPE]);

    useEffect(() => {
        getData();
    }, [pageCurrent, pageSize]);

    const showTotal = (total: number) => `${total}件`;

    const onChangePage: PaginationProps['onChange'] = (page, pageSize) => {
        setPageCurrent(page);
        setPageSize(pageSize);
    };

    return (
        <div className="w-full px-5">
            <h3 className="mb-5">キューブ履歴一覧</h3>
            <Form form={form} className="flex justify-center gap-5">
                <Form.Item name="type">
                    <Select
                        className="w-[250px]"
                        size="large"
                        value={type}
                        onChange={setType}
                        options={typeOptions}
                        placeholder="アクションを選択してください"
                        allowClear
                    ></Select>
                </Form.Item>
                <Form.Item name="rangeDate">
                    <RangePicker format={dateFormat} className="w-[350px]" size="large" onChange={handleChangeDate} />
                </Form.Item>
                {studio && studio?.plan == PLAN_TYPES.ADMIN && (
                    <Form.Item name="provider">
                        <Select
                            defaultValue={''}
                            className="w-[250px]"
                            size="large"
                            value={provider}
                            onChange={setProvider}
                            options={providerOptions}
                        ></Select>
                    </Form.Item>
                )}
            </Form>
            <div className="flex justify-center gap-5">
                <Button variant="contained" color="primary" className="normal-case w-[120px] " onClick={handleSearch}>
                    検索
                </Button>
                <Button variant="contained" color="inherit" className="normal-case w-[120px]" onClick={handleReset}>
                    リセット
                </Button>
            </div>
            <div className="flex justify-end items-center pb-2">
                <Pagination
                    className="mt-[16px]"
                    current={pageCurrent}
                    onChange={onChangePage}
                    total={total}
                    pageSize={pageSize}
                    showTotal={showTotal}
                />
            </div>
            <CubeHistoryTable
                dataSource={dataSource}
                loading={isLoading}
                page={pageCurrent}
                pageSize={pageSize}
                onRow={setRowSelected}
                onDetail={setOpenDetail}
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
            {openDetail && (
                <DetailModal
                    open={openDetail}
                    value={rowSelected}
                    onCancel={() => {
                        setOpenDetail(false);
                        setRowSelected(null);
                    }}
                />
            )}
        </div>
    );
};

export default CubeHistoryList;
