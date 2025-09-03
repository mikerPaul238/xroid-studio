import { Button } from '@mui/material';
import LlmModelsApi, { ListParams } from '@src/common/commonApis/llmModelsApi';
import { DOCS_MODEL, getModelLabel, LLM_MODELS } from '@src/constants/llmModels';
import { AI_VERSION_PAGE_SIZE_DEFAULT } from '@src/constants/pagination';
import { LlmModel } from '@src/types/types';
import { Input, Pagination, PaginationProps, Select } from 'antd';
import { useEffect, useMemo, useState } from 'react';
import { toast } from 'react-toastify';
import LlmModelModal from './Modals/LlmModelModal';
import LlmModelsTable from './Partials/Table';
import AddIcon from '@mui/icons-material/Add';
import TestModal from './Modals/TestModal';
import DeleteConfirmModal from './Modals/DeleteConfirmModal';
import SwapModal from './Modals/SwapModal';
import ChatGPTModal from './Modals/DocsAIModal';
import Link from 'next/link';
import { LuPin } from 'react-icons/lu';
import useAllOpenAIModels from '@src/hooks/useAllOpenAIModels';
import useAllGeminiModels from '@src/hooks/useAllGeminiModels';
import DocsAIModal from './Modals/DocsAIModal';

export type TActionType = 'create' | 'edit' | 'copy' | 'swap';

const AIVersions = () => {
    const { mutate: refreshOpenAI } = useAllOpenAIModels();
    const { mutate: refreshGemini } = useAllGeminiModels();

    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [openEditor, setOpenEditor] = useState<boolean>(false);

    const [pageCurrent, setPageCurrent] = useState<number>(1);
    const [pageSize, setPageSize] = useState<number>(AI_VERSION_PAGE_SIZE_DEFAULT);
    const [total, setTotal] = useState<number>(0);
    const [dataSource, setDataSource] = useState<LlmModel[]>([]);
    const [rowSelected, setRowSelected] = useState<LlmModel | null>(null);
    const [keyword, setKeyword] = useState<string>('');
    const [serviceType, setServiceType] = useState<string>(null);
    const [status, setStatus] = useState<string>(null);
    const [openConfirmDelete, setOpenConfirmDelete] = useState<boolean>(false);
    const [openTest, setOpenTest] = useState<boolean>(false);
    const [openSwap, setOpenSwap] = useState<boolean>(false);
    const [actionType, setActionType] = useState<TActionType>('create');
    const [openDocsAi, setOpenDocAi] = useState<boolean>(false);

    const handleReset = async () => {
        setKeyword('');
        setServiceType(null);
        setStatus(null);
        try {
            setIsLoading(true);
            const response = await LlmModelsApi.getList({});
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
            if (serviceType) params.serviceType = serviceType;
            if (status) params.status = status;

            const response = await LlmModelsApi.getList(params);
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

    const fetchLlmModelList = async () => {
        try {
            setIsLoading(true);
            let params: ListParams = {
                page: pageCurrent,
                size: pageSize,
            };

            if (keyword.trim()) params.keyword = keyword.trim();
            if (serviceType) params.serviceType = serviceType;
            if (status) params.status = status;

            const response = await LlmModelsApi.getList(params);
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
        fetchLlmModelList();
    }, [pageCurrent, pageSize]);

    const onChangePage: PaginationProps['onChange'] = (page, pageSize) => {
        setPageCurrent(page);
        setPageSize(pageSize);
    };

    const showTotal = (total: number) => `${total}件`;

    const modelOptions = useMemo(() => {
        const models = Object.values(LLM_MODELS).map((value) => ({
            value: value,
            label: getModelLabel(value),
        }));
        return models;
    }, []);

    return (
        <div className="w-full px-5">
            <div className="flex">
                <h3 className="mr-10">AIバージョン一覧</h3>
                <div className="flex gap-2 mt-6">
                    <LuPin className="text-amber-300" />
                    <div className="flex gap-3">
                        {DOCS_MODEL.length &&
                            DOCS_MODEL.map((item, index) => (
                                <Link key={index} href={item.href} target="_blank" className="text-darkBlue text-xs">
                                    {item.name}
                                </Link>
                            ))}
                    </div>
                </div>
            </div>
            <div className="flex justify-center gap-5 ">
                <Input
                    className="w-[300px]"
                    size="large"
                    placeholder="モデルを入力してください"
                    value={keyword}
                    onChange={(e) => setKeyword(e.target.value.trim())}
                    allowClear
                />
                <Select
                    className="w-[250px]"
                    size="large"
                    value={serviceType}
                    onChange={setServiceType}
                    options={modelOptions}
                    placeholder="タイプを選択してください"
                    allowClear
                ></Select>
                <Select
                    value={status}
                    size="large"
                    options={[
                        { value: 'public', label: '公開' },
                        { value: 'private', label: '非公開' },
                    ]}
                    className="w-[150px]"
                    onChange={setStatus}
                    placeholder="ステータス"
                    allowClear
                ></Select>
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
                <div className="flex gap-4">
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
                    <Button
                        variant="contained"
                        color="warning"
                        className="normal-case"
                        onClick={() => {
                            setOpenTest(true);
                        }}
                    >
                        すべてモデルをチェック
                    </Button>
                    <Button
                        variant="contained"
                        color="success"
                        className="normal-case"
                        onClick={() => setOpenDocAi(true)}
                    >
                        すべてのモデルは資料から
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
            <LlmModelsTable
                dataSource={dataSource}
                loading={isLoading}
                page={pageCurrent}
                pageSize={pageSize}
                onOpenEditor={(value) => {
                    setActionType('edit');
                    setOpenEditor(value);
                }}
                onOpenDelete={setOpenConfirmDelete}
                onOpenCopy={(value) => {
                    setActionType('copy');
                    setOpenEditor(value);
                }}
                onOpenSwap={(value) => {
                    setActionType('swap');
                    setOpenSwap(value);
                }}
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
                <LlmModelModal
                    action={actionType}
                    open={openEditor}
                    onClose={() => setOpenEditor(false)}
                    value={rowSelected}
                    models={dataSource}
                    onRefresh={() => {
                        fetchLlmModelList();
                        refreshOpenAI();
                        refreshGemini();
                    }}
                />
            )}
            {openConfirmDelete && (
                <DeleteConfirmModal
                    open={openConfirmDelete}
                    dataSource={dataSource}
                    model={rowSelected}
                    onClose={() => setOpenConfirmDelete(false)}
                    onRefresh={fetchLlmModelList}
                />
            )}
            {openTest && <TestModal open={openTest} onCancel={() => setOpenTest(false)} models={dataSource} />}
            {openSwap && (
                <SwapModal
                    open={openSwap}
                    onClose={() => setOpenSwap(false)}
                    dataSource={dataSource}
                    model={rowSelected}
                />
            )}
            {openDocsAi && (
                <DocsAIModal
                    open={openDocsAi}
                    onClose={() => {
                        setOpenDocAi(false);
                        setRowSelected(null);
                    }}
                    setOpenEditor={setOpenEditor}
                    setActionType={setActionType}
                    setRowSelect={setRowSelected}
                />
            )}
        </div>
    );
};
export default AIVersions;
