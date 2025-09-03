import React, { ReactNode } from 'react';
import SideBarLeft from '@src/components/Layout/Sidebar/SideBarLeft';
import Header from '@src/components/Layout/Header';
import useMeasure from 'react-use-measure';
import LoadingScreen from '../Common/LoadingScreen';
import { useAppSelector } from '@src/redux/store';
import AuthProvider from '@src/contexts/AuthProvider';

type Props = {
    children: ReactNode;
};

function Layout({ children }: Props) {
    const [leftRef] = useMeasure();
    const isLoading = useAppSelector((state) => state.loadingReducer.loading);
    return (
        <AuthProvider>
            <div className="relative h-full bg-white">
                <Header />
                <div className="flex flex-row w-full">
                    <div className="mt-16" ref={leftRef}>
                        <SideBarLeft />
                    </div>
                    <div className="flex-1 w-full h-full min-h-screen pt-[74px] overflow-hidden bg-gray-100">
                        {children}
                    </div>
                </div>
            </div>
            {isLoading && <LoadingScreen />}
        </AuthProvider>
    );
}

export default Layout;
