import React, { useMemo } from 'react';
import ActionSubFolderPopover from './ActionSubFolder';
import classNames from 'classnames';
import FolderIcon from '@src/common/data/svgData/folder-open-icon.svg';

interface Props {
    item: any;
    folder: string;
    onChange: (id: string) => void;
}

export default function FolderItem({ item, folder, onChange }: Props) {
    const isActive = useMemo(() => {
        if (!item?.id && !folder) return true;
        return folder === item?.id;
    }, [item, folder]);

    return (
        <div
            key={item.id}
            className={classNames('relative rounded-md min-w-[195px] p-6 bg-white group-item', {
                'bg-[#dbeafe]': isActive,
                'hover:bg-[#dbeafe]': isActive,
            })}
        >
            {item?.id && (
                <div className="absolute top-0 right-0 h-10">
                    <ActionSubFolderPopover
                        className={'h-[30px] min-w-[40px] rounded-md flex items-center justify-center'}
                        subFolder={item}
                    />
                </div>
            )}
            <div className="flex flex-col items-center cursor-pointer" onClick={() => onChange(item?.id)}>
                <FolderIcon height={90} width={45} fill={'#9B9B9B'} />
                <span className="items-center text-black line-clamp-1">{item?.name}</span>
            </div>
        </div>
    );
}
