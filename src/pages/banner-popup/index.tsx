import React, { useState } from 'react';
import Popup from '@src/components/bannerPopup/Popup';
import Banner from '@src/components/bannerPopup/Banner';
import { NextSeo } from 'next-seo';
import { Tabs } from 'antd';
import type { TabsProps } from 'antd';

export default function BannerPopup() {
    const [tabValue, setTabValue] = useState<string>('1');

    const items: TabsProps['items'] = [
        {
            key: '1',
            label: 'バナー',
            children: <Banner />,
        },
        {
            key: '2',
            label: 'ポップアップ',
            children: <Popup />,
        },
    ];

    return (
        <>
            <NextSeo title="バナー＆ポップアップ" />
            <div className="bg-white mt-6 mx-3 p-2">
                <Tabs
                    defaultActiveKey={tabValue}
                    items={items}
                    onChange={setTabValue}
                    tabBarStyle={{
                        paddingLeft: '20px',
                    }}
                />
            </div>
        </>
    );
}
