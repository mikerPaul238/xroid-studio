import { Button } from '@mui/material';
import { Prompt, TAction } from '@src/types/prompt';
import { Category } from '@src/types/types';
import classNames from 'classnames';
import React from 'react';

interface Props {
    item?: Prompt | null;
    category?: Category | null;
    onSave?: () => void;
    onEdit?: () => void;
    onCancel?: () => void;
    onDelete?: () => void;
    onCopy?: () => void;
    onSelect?: () => void;
    action?: TAction;
}

const Actions = ({
    item,
    category,
    onSave,
    onEdit,
    onCancel,
    onDelete,
    onCopy,
    onSelect,
    action = 'editor',
}: Props) => {
    return (
        <div className="w-full gap-4 mt-[20px]">
            <div className="flex justify-center gap-x-[10px]">
                {action === 'editor' && (
                    <>
                        <Button
                            className={classNames(
                                'w-[200px] p-2 text-white bg-[rgb(57,122,187)] border-none cursor-pointer hover:bg-[hsl(209,77%,63%)] hover:shadow-lg transition-all duration-300'
                            )}
                            onClick={() => onSave()}
                        >
                            保存
                        </Button>
                        <Button
                            variant="outlined"
                            className="w-[200px] bg-white text-gray-900"
                            onClick={() => onCancel()}
                        >
                            キャンセル
                        </Button>
                        {item && (
                            <Button
                                variant="outlined"
                                className="w-[200px] bg-white text-red-500"
                                disabled={!item}
                                onClick={() => onDelete()}
                            >
                                削除
                            </Button>
                        )}
                    </>
                )}

                {action === 'template' && (
                    <>
                        <Button
                            disabled={!item && !category}
                            className={classNames('w-[200px] p-2 text-white border-none transition-all duration-300', {
                                'bg-[rgb(24,118,210)] cursor-pointer hover:bg-[hsl(209,77%,63%)] hover:shadow-lg':
                                    item || category,
                                'bg-gray-400 cursor-not-allowed': !item && !category,
                            })}
                            onClick={() => onEdit()}
                        >
                            コピーして編集
                        </Button>
                        <Button
                            disabled={!item && !category}
                            className={classNames('w-[200px] p-2 text-white border-none transition-all duration-300', {
                                'bg-[rgb(24,118,210)] cursor-pointer hover:bg-[hsl(209,77%,63%)] hover:shadow-lg':
                                    item || category,
                                'bg-gray-400 cursor-not-allowed': !item && !category,
                            })}
                            onClick={() => onCopy()}
                        >
                            コピーして保存
                        </Button>
                    </>
                )}

                {(action === 'copy' || action === 'copyAndSave') && (
                    <>
                        <Button
                            disabled={!category}
                            className={classNames('w-[200px] p-2 text-white border-none transition-all duration-300', {
                                'bg-[rgb(24,118,210)] cursor-pointer hover:bg-[hsl(209,77%,63%)] hover:shadow-lg':
                                    category,
                                'bg-gray-400 cursor-not-allowed': !category,
                            })}
                            onClick={() => onSave()}
                        >
                            保存
                        </Button>
                    </>
                )}

                {action === 'select' && (
                    <>
                        <Button
                            className={classNames(
                                'w-[200px] p-2 text-white bg-[rgb(24,118,210)] border-none cursor-pointer hover:bg-[hsl(209,77%,63%)] hover:shadow-lg transition-all duration-300'
                            )}
                            onClick={() => onSave()}
                        >
                            保存
                        </Button>
                        <Button
                            disabled={!item}
                            className={classNames('w-[200px] p-2 text-white border-none transition-all duration-300', {
                                'bg-[rgb(24,118,210)] cursor-pointer hover:bg-[hsl(209,77%,63%)] hover:shadow-lg': item,
                                'bg-gray-400 cursor-not-allowed': !item,
                            })}
                            onClick={() => onSelect()}
                        >
                            ブロックへコピー
                        </Button>
                        <Button
                            variant="outlined"
                            className="w-[200px] bg-white text-gray-900"
                            onClick={() => onCancel()}
                        >
                            キャンセル
                        </Button>
                        {item && (
                            <Button
                                variant="outlined"
                                className="w-[200px] bg-white text-red-500"
                                disabled={!item}
                                onClick={() => onDelete()}
                            >
                                削除
                            </Button>
                        )}
                    </>
                )}
            </div>
        </div>
    );
};

export default Actions;
