import React from 'react';
import { Skeleton } from 'antd';

interface Props {
    items?: number;
}

const ChapterLoading = ({ items = 5 }: Props) => {
    return (
        <>
            {Array(items)
                .fill(0)
                .map((_, index) => (
                    <div key={index} className="w-full px-3 py-1">
                        <Skeleton.Input
                            style={{
                                height: '57px',
                            }}
                            active
                            rootClassName="skeleton-custom"
                        />
                    </div>
                ))}
        </>
    );
};

export default ChapterLoading;
