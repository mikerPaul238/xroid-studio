import React, { useState, useCallback, useMemo } from 'react';
import { NextSeo } from 'next-seo';
import { Tabs } from 'antd';
import type { TabsProps } from 'antd';
import PackageTab from '@src/components/Packages/PackageTab';
import PlanTab from '@src/components/Packages/PlanTab';

const MemoizedPackageTab = React.memo(PackageTab);
const MemoizedPlanTab = React.memo(PlanTab);

const Packages: React.FC = () => {
    const [tabValue, setTabValue] = useState<string>('1');

    const handleTabChange = useCallback((key: string) => {
        setTabValue(key);
    }, []);

    const items: TabsProps['items'] = useMemo(
        () => [
            {
                key: '1',
                label: 'パッケージ',
                children: <MemoizedPackageTab />,
            },
            {
                key: '2',
                label: 'プラン',
                children: <MemoizedPlanTab />,
            },
        ],
        []
    );

    return (
        <>
            <NextSeo title="packages" />
            <div className="bg-white mt-6 mx-3 p-2">
                <Tabs
                    activeKey={tabValue}
                    items={items}
                    onChange={handleTabChange}
                    tabBarStyle={{ paddingLeft: '20px' }}
                />
            </div>
        </>
    );
};

export default Packages;
