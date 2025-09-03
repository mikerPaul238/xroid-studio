'use client';
import React, { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import classNames from 'classnames';
import { toast } from 'react-toastify';
import CubeIcon from '../Icons/CubeIcon';
import { IPackage } from '@src/types/package';
import PackageApi from '@src/common/commonApis/packageApi';
import StripeApi from '@src/common/commonApis/stripeApi';
import { Button } from '@mui/material';
import { formatNumber } from '@src/utils/common';
import { setCube } from '@src/redux/features/studioSlice';
import { useAppSelector } from '@src/redux/store';
import store from 'store';
import { STRIPE_CALLBACK_URL } from '@src/constants';
interface PurchaseProps {

}

export default function Purchase({}: PurchaseProps): JSX.Element {
    const dispatch = useDispatch();
    const [items, setItems] = useState<IPackage[]>([]);
    const [cubeCurrent, setCubeCurrent] = useState<number>(0);
    const [loading, setLoading] = useState<boolean>(false);
    const studio = useAppSelector((state) => state.studioReducer.studio);

    useEffect(() => {
        if(studio?.id){
            fetchPackageList(studio.id)
            setCubeCurrent(studio?.energyCube)
        }
    }, [studio]);

    const fetchPackageList = async (id: string) => {
        await PackageApi.getPackage(id).then((data)=>{
            setItems(data)
        }).catch((error) => {
            toast.error(error)
        })

    }

    const handleCheckout = async (_package: IPackage) => {
        setLoading(true);
        if (_package.isFree) {
            await PackageApi.payment({
                deviceId: studio?.id,
                packageId: _package.id,
                platform: 'Web',
                purchaseID: _package.id,
            })
                .then(() => {
                    const newCube = Number(cubeCurrent) + Number(_package.cube) + Number(_package.cubePlus);
                    const newItems = items.filter((item) => item.id !== _package.id);
                    setCubeCurrent(newCube);
                    dispatch(setCube(newCube));
                    setItems(newItems);
                    toast.success('お支払い完了');
                })
                .finally(() => {
                    setLoading(false);
                })
                .catch(() => {
                    toast.error('エラーが発生されました。お支払いが完了できません。');
                });
        } else {
            const link = await StripeApi.checkout({
                priceId: _package.stripe.priceId,
                userId: studio?.id,
                packageId: _package.id,
                callbackUrl: store.get(STRIPE_CALLBACK_URL) ?? window.location.href,
            }).catch(() => {
                toast.error('エラーが発生されました。お支払いが完了できません。');
            });
            window.location.assign(link as string);
        }
    };

    return (
        <div className="mb-10 mt-5 flex justify-center relative">
            <div
                className={classNames('w-full max-w-[800px]', {
                    'blur-sm': loading,
                    'pointer-events-none': loading,
                })}
            >
                <div className="text-primary bg-gradient-linear text-white p-2 rounded-[10px]">
                    <div className="flex justify-center ">
                        <CubeIcon className="w-[70px] h-[70px]" />
                    </div>
                    <div className="flex justify-center mt-2">保有エネキューブ</div>
                    <div className="flex justify-center font-bold text-[24px]">{formatNumber(cubeCurrent)}</div>
                </div>
                <div className="flex justify-between items-center mt-3">
                    <div className="font-bold  text-primary mt-5">キャンペン</div>
                </div>
                {items?.map((item, index) => (
                    <div className="flex justify-between items-center py-3 border-b-[1px] border-[#EDEDED]" key={index}>
                        <div className="flex items-center">
                            <CubeIcon className="w-[20px] h-[20px] m-2" />
                            {formatNumber(item.cube)}
                        </div>
                        <div
                            className={classNames(
                                'text-xs text-white flex items-center justify-center rounded-[15px] h-[20px] leading-[20px]',
                                {
                                    'min-w-[200px]': item.label,
                                    'bg-[#5AC539]': item.isCampaign,
                                    'bg-[#EC605A]': !item.isCampaign,
                                }
                            )}
                        >
                            {item.label}
                        </div>
                        <Button
                            disabled={loading}
                            variant="contained"
                            color="primary"
                            className="px-5 py-1 rounded-[10px] cursor-pointer min-w-[130px]"
                            onClick={() => {
                                handleCheckout(item);
                            }}
                        >
                            ￥{formatNumber(item.amount)}
                        </Button>
                    </div>
                ))}
            </div>
            {loading && (
                <img
                    src="/icons/spinner.svg"
                    alt=""
                    className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-20"
                />
            )}
        </div>
    );
}
