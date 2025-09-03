import { Divider, Popover } from 'antd';
import React, { useState } from 'react';
import ActionIcon from '@src/common/data/svgData/action1.svg';

type Props = {
    onMove?: () => void;
    onEdit?: (event?: any) => void;
    onCopy?: () => void;
    onDelete?: () => void;
    onReset?: () => void;
};

const MenuAction = ({ onMove, onEdit, onCopy, onDelete, onReset }: Props) => {
    const [open, setOpen] = useState<boolean>(false);

    const hide = () => {
        setOpen(false);
    };

    const handleOpenChange = (newOpen: boolean) => {
        setOpen(newOpen);
    };

    const EllipsisMenu = (
        <div className="flex flex-col w-full text-center">
            {onMove && (
                <>
                    <span
                        className="w-full cursor-pointer hover:text-blue-500"
                        onClick={() => {
                            onMove();
                            hide();
                        }}
                    >
                        移動する
                    </span>
                    <Divider className="border-t-1 border-gray-200 my-[3px]" />
                </>
            )}
            {onEdit && (
                <>
                    <span
                        className="w-full cursor-pointer hover:text-blue-500"
                        onClick={(event) => {
                            onEdit(event);
                            hide();
                        }}
                    >
                        編集する
                    </span>
                    <Divider className="border-t-1 border-gray-200 my-[3px]" />
                </>
            )}
            {onCopy && (
                <>
                    <span
                        className="w-full cursor-pointer hover:text-blue-500"
                        onClick={() => {
                            onCopy();
                            hide();
                        }}
                    >
                        コピーする
                    </span>
                    <Divider className="border-t-1 border-gray-200 my-[3px]" />
                </>
            )}
            {onReset && (
                <>
                    <span
                        className="w-full cursor-pointer hover:text-blue-500"
                        onClick={() => {
                            onReset();
                            hide();
                        }}
                    >
                        リセットする
                    </span>
                    <Divider className="border-t-1 border-gray-200 my-[3px]" />
                </>
            )}
            {onDelete && (
                <>
                    <span
                        className="w-full cursor-pointer hover:text-blue-500"
                        onClick={() => {
                            onDelete();
                            hide();
                        }}
                    >
                        削除する
                    </span>
                </>
            )}
        </div>
    );

    return (
        <Popover placement="bottom" content={EllipsisMenu} trigger="click" open={open} onOpenChange={handleOpenChange}>
            <div className="inline-block p-2 cursor-pointer">
                <ActionIcon />
            </div>
        </Popover>
    );
};

export default MenuAction;
