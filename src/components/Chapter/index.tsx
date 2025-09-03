import React, { useEffect, useRef, useState } from 'react';
import { Content } from '@src/types/content';
import ContentItem from '@src/components/Content/ContentItem';
import { debounce } from 'lodash';
import { SCROLL_THRESHOLD } from '@src/configs/constants';

type Props = {
    contentData: Content[];
    className?: string;
    isSubFolder?: boolean;
    page?: number;
    onLoadMoreData?: () => void;
    isRemain?: boolean;
    isLoading?: boolean;
    onLoading?: (boolean?) => void;
};

function Chapter({ contentData, className, page, isSubFolder, onLoadMoreData, isRemain, isLoading, onLoading }: Props) {
    const containerRef = useRef(null);
    const [items, setItems] = useState(contentData);

    useEffect(() => {
        setItems(contentData);
    }, [contentData]);

    useEffect(() => {
        const container = containerRef?.current;
        if (!container) return;
        const handleScroll = debounce(() => {
            const { scrollTop, scrollHeight, clientHeight } = container;
            if (scrollTop + clientHeight >= scrollHeight - SCROLL_THRESHOLD) {
                if (!isRemain || isLoading) {
                    return;
                }
                onLoading(true);
                onLoadMoreData();
            }
        }, 25);

        container.addEventListener('scroll', handleScroll);

        return () => {
            container.removeEventListener('scroll', handleScroll);
            handleScroll.cancel();
        };
    }, [containerRef?.current, contentData, isRemain]);

    return (
        <div className="relative flex-1 w-full">
            <div
                className="absolute top-0 bottom-0 left-0 right-0 grid grid-cols-1 gap-2 overflow-hidden overflow-y-auto lg:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4"
                ref={containerRef}
            >
                {items.map((item, index) => (
                    <div key={index}>
                        <ContentItem content={item} className={className} isSubFolder={isSubFolder} />
                    </div>
                ))}
            </div>
        </div>
    );
}

export default Chapter;
