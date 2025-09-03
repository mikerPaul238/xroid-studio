import { Divider, Popover } from 'antd';
import React, { useMemo, useState } from 'react';
import ActionIcon from '@src/common/data/svgData/action1.svg';
import { useAppSelector } from '@src/redux/store';
import { PLAN_TYPES } from '@src/constants/plan';
import LookIcon from '@src/components/Icons/LookIcon';
import classNames from 'classnames';

type Props = {
    onMove?: () => void;
    onEdit?: (event?: any) => void;
    onCopy?: () => void;
    onDelete?: () => void;
};

const MenuAction = ({ onMove, onEdit, onCopy, onDelete }: Props) => {
    const [open, setOpen] = useState<boolean>(false);
    const studio = useAppSelector((state) => state.studioReducer.studio);

    const isLocked = useMemo(() => {
        return [PLAN_TYPES.FREE].includes(studio?.plan);
    }, [studio]);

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
                        onClick={() => {
                            onEdit();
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
                        className={classNames('w-full cursor-pointer hover:text-blue-500', {
                            disable: isLocked,
                        })}
                        onClick={() => {
                            if (!isLocked) {
                                onCopy();
                                hide();
                            }
                        }}
                    >
                        コピーする {isLocked && <LookIcon className="w-3 h-3" />}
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
