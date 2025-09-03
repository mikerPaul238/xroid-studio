import { getModelLabel } from '@src/constants/llmModels';
import { LlmModel } from '@src/types/types';
import { Badge, Table, Tag, Tooltip } from 'antd';
import { ColumnsType } from 'antd/es/table';
import dayjs from 'dayjs';
import { AiOutlineDelete, AiOutlineEdit, AiOutlineCopy } from 'react-icons/ai';
import { IoMdSwap } from 'react-icons/io';

interface Props {
    dataSource: LlmModel[];
    loading: boolean;
    page: number;
    pageSize: number;
    onOpenEditor: (value: boolean) => void;
    onOpenDelete: (value: boolean) => void;
    onOpenCopy: (value: boolean) => void;
    onOpenSwap: (value: boolean) => void;
    onRow: (value: LlmModel) => void;
}
const LlmModelsTable = ({
    dataSource,
    loading,
    page,
    pageSize,
    onOpenEditor,
    onRow,
    onOpenDelete,
    onOpenCopy,
    onOpenSwap,
}: Props) => {
    const getDayLabel = (record: LlmModel) => {
        const expired = record?.expired;
        if (!expired) return '';
        const today = dayjs(new Date());
        const deadline = dayjs(expired);
        const day = deadline.diff(today, 'day');
        if (day == 0) return <Badge className="ml-2" count={`今日`} />;
        if (day > 0 && day <= 7) return <Badge color="#faad14" className="ml-2" count={`あと${day}日`} />;
        if (day > 0) return <Badge color="#52c41a" className="ml-2" count={`あと${day}日`} />;
        return <Badge className="ml-2" color="#bfbfbf" count="終了した" />;
    };

    const columns: ColumnsType<LlmModel> = [
        {
            title: 'No',
            dataIndex: 'no',
            key: 'no',
            align: 'center',
            render: (_, __, index) => <span>{(page - 1) * (pageSize ? pageSize : 0) + index + 1}</span>,
            width: 70,
        },
        {
            title: 'モデル名',
            dataIndex: 'name',
            key: 'name',
            sorter: (a, b) => a.name.localeCompare(b.name),
        },
        {
            title: 'バージョン一',
            dataIndex: 'model',
            key: 'model',
            sorter: (a, b) => a.model.localeCompare(b.model),
            render: (_, record) => (
                <div>
                    {record.model} {getDayLabel(record)}
                    {
                        record?.isDefault && (
                            <Badge className="ml-2" color="geekblue" count="デフォルト" />
                        )
                    }
                </div>
            ),
        },
        {
            title: 'コンテクスト',
            dataIndex: 'context',
            key: 'context',
            sorter: (a, b) => a.context.localeCompare(b.context),
        },
        {
            title: 'タイプ',
            dataIndex: 'service_type',
            key: 'service_type',
            render: (value, _) => getModelLabel(value),
            sorter: (a, b) => a.service_type.localeCompare(b.service_type),
        },
        {
            title: '順番',
            dataIndex: 'index',
            key: 'index',
            sorter: (a, b) => a.index - b.index,
        },
        {
            title: '入力価格',
            dataIndex: 'inputPrice',
            key: 'inputPrice',
            render: (value) => (
                <div className="flex justify-items-center items-center gap-1">
                    <span className="text-darkBlue font-bold ">{value || 0}</span>
                </div>
            ),
            sorter: (a, b) => a.inputPrice - b.inputPrice,
        },
        {
            title: '出力価格',
            dataIndex: 'outputPrice',
            key: 'outputPrice',
            render: (value) => (
                <div className="flex justify-items-center items-center gap-1">
                    <span className="text-darkBlue font-bold ">{value || 0}</span>
                </div>
            ),
            sorter: (a, b) => a.outputPrice - b.outputPrice,
        },
        {
            title: 'ステータス',
            dataIndex: 'isDeleted',
            key: 'isDeleted',
            render: (value) => (
                <>
                    {value ? (
                        <Tag className="py-1 px-3 font-bold">非公開</Tag>
                    ) : (
                        <Tag color="green" className="py-1 px-3 font-bold">
                            公開
                        </Tag>
                    )}
                </>
            ),
        },
        {
            title: '操作',
            key: 'action',
            align: 'center',
            width: 120,
            render: (_, record) => (
                <div className="flex justify-center ">
                    <div className="flex gap-1">
                        <Tooltip placement="top" title="変更">
                            <div
                                className="rounded border-none  p-1 text-red-600 cursor-pointer"
                                onClick={() => {
                                    onRow(record);
                                    onOpenSwap(true);
                                }}
                            >
                                <IoMdSwap className="h-5 w-5 fill-current" />
                            </div>
                        </Tooltip>
                        <Tooltip placement="top" title="コピー">
                            <div
                                className="rounded border-none p-1 cursor-pointer"
                                onClick={() => {
                                    onRow(record);
                                    onOpenCopy(true);
                                }}
                            >
                                <AiOutlineCopy className="h-5 w-5 fill-current cursor-pointer" />
                            </div>
                        </Tooltip>
                        <Tooltip placement="top" title="編集">
                            <div
                                className="rounded border-none p-1 text-blue-600 cursor-pointer"
                                onClick={() => {
                                    onRow(record);
                                    onOpenEditor(true);
                                }}
                            >
                                <AiOutlineEdit className="h-5 w-5 fill-current" />
                            </div>
                        </Tooltip>
                        <Tooltip placement="top" title="削除">
                            <div
                                className="rounded border-none  p-1 text-red-600 cursor-pointer"
                                onClick={() => {
                                    onRow(record);
                                    onOpenDelete(true);
                                }}
                            >
                                <AiOutlineDelete className="h-5 w-5 fill-current" />
                            </div>
                        </Tooltip>
                    </div>
                </div>
            ),
        },
    ];

    const getClass = (record: LlmModel) => {
        const expired = record?.expired;
        if (!expired) return '';
        const today = dayjs(new Date());
        const deadline = dayjs(expired);
        const day = deadline.diff(today, 'day');
        if (day >= 0 && day <= 7) return 'ant-table-row-warning';
        if (day < 0) return 'ant-table-row-expired';
        return '';
    };

    return (
        <Table
            rowKey="id"
            columns={columns}
            dataSource={dataSource}
            pagination={false}
            size={'small'}
            loading={loading}
            className="w-full"
            rowClassName={(record) => `data-row ${getClass(record)}`}
        />
    );
};

export default LlmModelsTable;
