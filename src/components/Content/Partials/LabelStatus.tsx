import classNames from 'classnames';
import React from 'react';
import { Tag } from 'antd';
import { STATUS } from '@src/configs/constants';
import { getStatusLabel } from '@src/constants/status';
import { FaGlobeAmericas } from 'react-icons/fa';
import { FaLink } from 'react-icons/fa6';
import { TbLockFilled } from 'react-icons/tb';

interface Props {
    className?: string;
    status: string;
}

const LabelStatus = ({ className, status }: Props) => {
    return (
        <div className={classNames('', className)}>
            {status === STATUS.private && (
                <Tag color="default" icon={<TbLockFilled className="mr-1 text-[12px]" />}>
                    {getStatusLabel(status)}
                </Tag>
            )}
            {status === STATUS.public && (
                <Tag color="processing" icon={<FaGlobeAmericas className="mr-1 text-[12px]" />}>
                    {getStatusLabel(status)}
                </Tag>
            )}
            {status === STATUS.unlisted && (
                <Tag color="warning" icon={<FaLink className="mr-1 text-[12px]" />}>
                    {getStatusLabel(status)}
                </Tag>
            )}
        </div>
    );
};

export default LabelStatus;
