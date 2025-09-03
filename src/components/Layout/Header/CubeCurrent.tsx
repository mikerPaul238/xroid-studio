'use client';
import CubeIcon from '@src/components/Icons/CubeIcon';
import { STRIPE_CALLBACK_URL } from '@src/constants';
import { useAppSelector } from '@src/redux/store';
import { formatNumber } from '@src/utils/common';
import Link from 'next/link';
import React from 'react';
import store from 'store';

interface Props {}

const CubeCurrent = ({}: Props) => {
    const studio = useAppSelector((state) => state.studioReducer.studio);

    const handleClick = () => {
        const previousUrl = window.location.href;
        store.set(STRIPE_CALLBACK_URL, previousUrl);
    };

    return (
        <Link href="/purchase" className="flex" onClick={handleClick}>
            <CubeIcon className="w-[20px] h-[20px]" />
            <span className="ml-1 text-darkBlue font-bold my-auto">{formatNumber(studio?.energyCube) || 0}</span>
        </Link>
    );
};

export default CubeCurrent;
