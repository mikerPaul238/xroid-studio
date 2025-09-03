'use client';
import { Tab, TabList, TabPanel, Tabs } from 'react-tabs';
import Tab1 from './Tab1';
import Tab2 from './Tab2';
import Tab3 from './Tab3';
import { memo, useMemo, useState } from 'react';
import { InquiryForm } from '@src/types/types';
import { TAB_KEYS } from '@src/constants/tabs';

const Inquiry = () => {
    const [inquiry, setInquiry] = useState<InquiryForm>({ type: '', reasons: '' });
    const [tabIndex, setTabIndex] = useState<number>(TAB_KEYS.TAB_0);

    const isDisableTab1 = useMemo(() => {
        if (tabIndex === TAB_KEYS.TAB_1) return true;
        if (tabIndex === TAB_KEYS.TAB_2) return true;
        return false;
    }, [tabIndex]);

    const isDisableTab2 = useMemo(() => {
        if (tabIndex === TAB_KEYS.TAB_0) return true;
        if (tabIndex === TAB_KEYS.TAB_2) return true;
        return false;
    }, [tabIndex]);

    const isDisableTab3 = useMemo(() => {
        if (tabIndex === TAB_KEYS.TAB_0) return true;
        if (tabIndex === TAB_KEYS.TAB_1) return true;
        return false;
    }, [tabIndex]);

    const handleChangeTab = (index: number) => {
        if (index === tabIndex) return;
        if (tabIndex === TAB_KEYS.TAB_1 && index === TAB_KEYS.TAB_0) setTabIndex(TAB_KEYS.TAB_0);
        if (tabIndex === TAB_KEYS.TAB_2) setTabIndex(index);
    };

    return (
        <div className="h-full">
            <Tabs className="flex flex-col" selectedIndex={tabIndex} onSelect={(index) => setTabIndex(index)}>
                <TabList className="flex justify-center mb-1 header-tabs">
                    <Tab
                        disabled={isDisableTab1}
                        className="cursor-pointer"
                        onClick={() => handleChangeTab(TAB_KEYS.TAB_0)}
                    >
                        <div className="relative">
                            <svg xmlns="http://www.w3.org/2000/svg" width="105" height="34" viewBox="0 0 105 34">
                                <path d="M95 0L105 17L95 34H0.000372887L0 0L95 0Z" fill="#EAEAEA" />
                            </svg>
                            <span className="absolute top-[50%] left-[50%] translate-y-[-50%] translate-x-[-50%] text-[#212123] text-xs font-bold tab-text">
                                入力
                            </span>
                        </div>
                    </Tab>
                    <Tab
                        disabled={isDisableTab2}
                        className="cursor-pointer mx-[-6px]"
                        onClick={() => handleChangeTab(TAB_KEYS.TAB_1)}
                    >
                        <div className="relative">
                            <svg xmlns="http://www.w3.org/2000/svg" width="105" height="34" viewBox="0 0 105 34">
                                <path d="M95 0L105 17L95 34H0.00037384L10.0002 17L0 0L95 0Z" fill="#EAEAEA" />
                            </svg>
                            <span className="absolute top-[50%] left-[50%] translate-y-[-50%] translate-x-[-50%] text-[#212123] text-xs font-bold tab-text">
                                確認
                            </span>
                        </div>
                    </Tab>
                    <Tab
                        disabled={isDisableTab3}
                        className="cursor-pointer"
                        onClick={() => handleChangeTab(TAB_KEYS.TAB_2)}
                    >
                        <div className="relative">
                            <svg xmlns="http://www.w3.org/2000/svg" width="100" height="34" viewBox="0 0 100 34">
                                <path d="M100 0V17V34H0.00037384L10.0002 17L0 0L100 0Z" fill="#EAEAEA" />
                            </svg>
                            <span className="absolute top-[50%] left-[50%] translate-y-[-50%] translate-x-[-50%] text-[#212123] text-xs font-bold tab-text">
                                完了
                            </span>
                        </div>
                    </Tab>
                </TabList>

                <TabPanel disabled={isDisableTab1}>
                    <Tab1 inquiry={inquiry} onChangeInquiry={setInquiry} onChangeTab={setTabIndex} />
                </TabPanel>
                <TabPanel disabled={isDisableTab2}>
                    <Tab2 inquiry={inquiry} onChangeTab={setTabIndex} />
                </TabPanel>
                <TabPanel disabled={isDisableTab3}>
                    <Tab3 onChangeInquiry={setInquiry} onChangeTab={setTabIndex} />
                </TabPanel>
            </Tabs>
        </div>
    );
};

export default memo(Inquiry);
