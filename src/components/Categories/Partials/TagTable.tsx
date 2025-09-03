import { Category, LlmModel } from '@src/types/types';
import { Table, Tooltip } from 'antd';
import { ColumnsType } from 'antd/es/table';
import dayjs from 'dayjs';
import { AiOutlineDelete, AiOutlineEdit } from 'react-icons/ai';

interface Props {
    dataSource: Category[] | [];
    loading: boolean;
    page: number;
    pageSize: number;
    onOpenEditor: (value: boolean) => void;
    onOpenDelete: (value: boolean) => void;
    onRow: (value: LlmModel) => void;
}
const TagTable = ({ dataSource, loading, page, pageSize, onOpenEditor, onRow, onOpenDelete }: Props) => {
    const columns: ColumnsType<Category> = [
        {
            title: 'No',
            dataIndex: 'no',
            key: 'no',
            align: 'center',
            render: (_, __, index) => <span>{(page - 1) * (pageSize ? pageSize : 0) + index + 1}</span>,
            width: 50,
        },
        {
            title: 'カテゴリ名',
            dataIndex: 'parentName',
            key: 'parentName',
            sorter: (a, b) => a.parentName.localeCompare(b.parentName),
        },
        {
            title: 'タグ名',
            dataIndex: 'name',
            key: 'name',
            sorter: (a, b) => a.name.localeCompare(b.name),
        },
        {
            title: '作成日',
            dataIndex: 'created',
            key: 'createdAt',
            sorter: (a, b) => a.createdAt - b.createdAt,
            render: (value) => <span>{dayjs(value).format('YYYY-MM-DD HH:mm')}</span>,
            width: 200
        },
        {
            title: '操作',
            key: 'action',
            align: 'center',
            width: 200,
            render: (_, record) => (
                <div className="flex justify-center ">
                    <div className="flex gap-1">
                        {/* <Tooltip placement="top" title="編集">
                            <div
                                className="rounded border-none p-1 text-blue-600 cursor-pointer"
                                onClick={() => {
                                    onRow(record);
                                    onOpenEditor(true);
                                }}
                            >
                                <AiOutlineEdit className="h-5 w-5 fill-current" />
                            </div>
                        </Tooltip> */}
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

    return (
        <Table
            rowKey="id"
            columns={columns}
            dataSource={dataSource}
            pagination={false}
            size={'small'}
            loading={loading}
            className="w-full"
        />
    );
};

export default TagTable;
