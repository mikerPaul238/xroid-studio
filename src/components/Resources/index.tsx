import React, { useEffect, useState } from 'react';
import { Tab } from '@mui/material';
import { TabContext, TabList, TabPanel } from '@mui/lab';
import SlideTab from './SlideTab';
import SheetTab from './SheetTab';
import { useSearchParams } from 'next/navigation';
import { useRouter } from 'next/router';

interface Props {}

enum RESOURCE_TYPE {
    SLIDE = 'slide',
    SHEET = 'sheet',
}

const Resources = ({}: Props) => {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [tab, setTab] = useState<RESOURCE_TYPE>(RESOURCE_TYPE.SLIDE);

    const tabKey = searchParams.get('tab') ?? '';

    useEffect(() => {
        switch (tabKey.toLowerCase()) {
            case RESOURCE_TYPE.SLIDE:
                setTab(RESOURCE_TYPE.SLIDE);
                break;
            case RESOURCE_TYPE.SHEET:
                setTab(RESOURCE_TYPE.SHEET);
                break;
            default:
        }
    }, [tabKey]);

    const handleSelectTab = (_, value: string) => {
        setTab(value as RESOURCE_TYPE);
        const updatedParams = { tab: value };
        router.push({
            pathname: router.pathname,
            query: updatedParams,
        });
    };

    const TABS = [
        {
            label: 'スライド',
            value: 'slide',
            component: <SlideTab />,
        },
        {
            label: 'スプレッドシート',
            value: 'sheet',
            component: <SheetTab />,
        },
    ];

    return (
        <>
            <TabContext value={tab}>
                <div className="flex justify-center">
                    <TabList onChange={handleSelectTab}>
                        {TABS.map((tab, index) => (
                            <Tab key={index} label={tab.label} value={tab.value} />
                        ))}
                    </TabList>
                </div>
                {TABS.map((tab, index) => (
                    <TabPanel key={index} value={tab.value}>
                        {tab.component}
                    </TabPanel>
                ))}
            </TabContext>
        </>
    );
};

export default Resources;
