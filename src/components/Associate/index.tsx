import React, { useEffect, useMemo, useState } from 'react';
import { Button } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { QaDocTemplate } from '@src/types/qaDocTemplate';
import QaDocTable from './Partials/QaDocTable';
import OpenAIGPTModal from '@src/components/Associate/Modals/OpenAIGPTModal';
import AssociateService from '@src/common/commonApis/asscociateAIApi';
import { toast } from 'react-toastify';
import { Input, Pagination, PaginationProps, Select } from 'antd';
import DeleteConfirmModal from '../Common/Modals/DeleteConfirmModal';
import { findCommonElements } from '@src/utils/common';

type props = {
    userId?: string;
    handleSelectItem?: (item: QaDocTemplate) => void;
    selectItem?: QaDocTemplate;
    isHidenHeader?: boolean;
};

function QaDocList({ isHidenHeader = false, userId, selectItem, handleSelectItem = () => {} }: props) {
    const [openEdit, setOpenEdit] = useState(false);
    const [openDelete, setOpenDelete] = useState(false);
    const [item, setItem] = useState<QaDocTemplate | undefined>(selectItem);
    const [pageCurrent, setPageCurrent] = useState<number>(1);
    const [pageSize, setPageSize] = useState<number>(10);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [dataSource, setDataSource] = useState<QaDocTemplate[]>([]);
    const [total, setTotal] = useState<number>(0);
    const [openAdd, setOpenAdd] = useState(false);
    const [keyword, setKeyword] = useState<string>('');
    const [type, setType] = useState<string[]>([]);

    const maxIndex = useMemo(() => {
        return dataSource?.length ? Math.max(...dataSource?.map((d) => d?.index)) : -1;
    }, [dataSource]);

    const handleReset = async () => {
        setKeyword('');
        setType([]);
        try {
            setIsLoading(true);
            const response = await AssociateService.getAll({});
            const { items, totalItems, page, size } = response.data.data as any;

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
            let params = {
                page: pageCurrent,
                size: pageSize,
                keyword: keyword,
                type: type.length ? type.concat(',') : '',
            };

            const response = await AssociateService.getAll(params);
            const { items, totalItems, page, size } = response.data.data as any;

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
            let params = {
                page: pageCurrent,
                size: pageSize,
            };

            const response = await AssociateService.getAll(params);
            const { items, totalItems, page, size } = response.data.data as any;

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

    const handleDelete = async () => {
        try {
            await AssociateService.remove(item?.id);
            getData();
            toast.success('削除しました。');
        } catch (e) {
            toast.error('削除に失敗しました。');
        } finally {
            setOpenDelete(false);
        }
    };

    useEffect(() => {
        getData();
    }, []);

    const showTotal = (total: number) => `${total}件`;

    const onChangePage: PaginationProps['onChange'] = (page, pageSize) => {
        setPageCurrent(page);
        setPageSize(pageSize);
    };

    useEffect(() => {
        getData();
    }, [pageCurrent, pageSize]);

    const typeOptions = [
        {
            label: 'URL',
            value: 'URL',
        },
        {
            label: 'YOUTOBE',
            value: 'YOUTOBE',
        },
        {
            label: 'PDF',
            value: 'PDF',
        },
        {
            label: 'SHEET',
            value: 'SHEET',
        },
    ];

    const handleSelectType = (values: string[]) => {
        const array1 = typeOptions.map((item) => item.value);
        const selectd = findCommonElements(array1, values);
        return setType(selectd);
    };

    return (
        <div className="flex flex-col px-5">
            {!isHidenHeader && (
                <>
                    <h3 className="mb-5">ナレッジ管理（RAG）一覧</h3>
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
                            mode="tags"
                            className="w-[250px]"
                            size="large"
                            value={type}
                            onChange={handleSelectType}
                            options={typeOptions}
                            placeholder="タイプを選択してください"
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
                        <Button
                            variant="contained"
                            color="inherit"
                            className="normal-case w-[120px]"
                            onClick={handleReset}
                        >
                            リセット
                        </Button>
                    </div>
                </>
            )}
            <div className="flex justify-between items-center pb-2">
                <div className="flex gap-3">
                    <Button
                        variant="contained"
                        startIcon={<AddIcon />}
                        color="primary"
                        className="w-fit"
                        onClick={() => setOpenAdd(true)}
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
            <QaDocTable
                handleSelectItem={handleSelectItem}
                selectItem={selectItem}
                page={pageCurrent}
                pageSize={pageSize}
                dataSource={dataSource}
                loading={isLoading}
                setOpenEdit={setOpenEdit}
                setOpenDelete={setOpenDelete}
                setItem={setItem}
                isHiden={isHidenHeader}
            />
            <OpenAIGPTModal
                refresh={getData}
                item={item}
                userId={userId}
                isUpdate={true}
                openModal={openEdit}
                setOpenModel={setOpenEdit}
            />

            <OpenAIGPTModal
                refresh={getData}
                openModal={openAdd}
                isUpdate={false}
                setOpenModel={setOpenAdd}
                userId={userId}
                index={maxIndex}
            />

            {openDelete && (
                <DeleteConfirmModal
                    title="このデータ連携を削除しますか？"
                    open={openDelete}
                    onClose={() => setOpenDelete(false)}
                    onSubmit={handleDelete}
                />
            )}
        </div>
    );
}

export default QaDocList;
