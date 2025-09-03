import { Button, Dropdown, MenuProps } from 'antd';
import React, { useEffect, useMemo, useState } from 'react';
import { IoIosArrowDown } from 'react-icons/io';
import { STATUS } from '@src/configs/constants';
import { useAppSelector } from '@src/redux/store';
import { CONTENT_STATUS } from '@src/constants/status';
interface Props {
    value: string;
    onChange: (value: string) => void;
    className?: string;
}

const ContentVisibility = ({ value = STATUS.private, onChange, className }: Props) => {
    const [key, setKey] = useState<string>(value);
    const studio = useAppSelector((state) => state.studioReducer.studio);

    useEffect(() => {
        setKey(value);
    }, [value]);

    const items: MenuProps['items'] = useMemo(() => {
        return CONTENT_STATUS.map((item) => {
            return {
                key: item?.key,
                label: (
                    <div className="flex items-center gap-x-2">
                        {item?.icon}
                        <div className="flex flex-col text-sm gap-y-[2px]">
                            <span className="font-medium">{item?.title}</span>
                            <span>{item?.description}</span>
                        </div>
                    </div>
                ),
                disabled: !item.permissions.includes(studio?.plan),
            };
        });
    }, [CONTENT_STATUS, studio]);

    const seleted = useMemo(() => {
        return CONTENT_STATUS.find((item) => item.key === key);
    }, [key]);

    return (
        <Dropdown
            menu={{
                items,
                selectedKeys: [key],
                selectable: true,
                onSelect: (value) => {
                    setKey(value.key);
                    onChange(value.key);
                },
            }}
            trigger={['click']}
            className={className}
        >
            <Button className="flex items-center gap-x-2 h-max">
                {seleted?.icon}
                <div className="flex flex-col gap-y-[2px] flex-1 items-start min-w-[200px]">
                    <span className="font-bold">{seleted?.title}</span>
                    <span>{seleted?.description}</span>
                </div>
                <div className="pl-1 translate-y-[2px]">
                    <IoIosArrowDown size={18} />
                </div>
            </Button>
        </Dropdown>
    );
};

export default ContentVisibility;
