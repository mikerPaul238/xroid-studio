import StripeApi from '@src/common/commonApis/stripeApi';
import { useAppSelector } from '@src/redux/store';
import { NextSeo } from 'next-seo';
import React, { useEffect, useState } from 'react';
import PlanApi from '@src/common/commonApis/planApi';
import { toast } from 'react-toastify';
import { setStudio } from '@src/redux/features/studioSlice';
import { useDispatch } from 'react-redux';
import { FaCheck } from 'react-icons/fa';
import { GoArrowDownRight, GoArrowRight } from 'react-icons/go';
import { PiWarningCircleLight } from 'react-icons/pi';
import { getPlanName } from '@src/utils/studio';
import classNames from 'classnames';
import { getTimeLabel, getTimeLabelV2 } from '@src/constants/plan';

const PLAN_TYPE = {
    MONTH: 'monthly',
    YEAR: 'yearly',
};

const Button = ({ onSubmit, name }: any) => {
    return (
        <button
            onClick={onSubmit}
            className="button-icon relative w-full rounded-[8px] cursor-pointer bg-black font-[500] text-white flex items-center justify-center h-[52px] overflow-hidden"
        >
            {name}を選択
            <GoArrowDownRight size={24} className="icon-default ml-[12px] transition-all duration-300" />
            <GoArrowRight size={24} className="icon-hover hidden ml-[12px] transition-all duration-300" />
        </button>
    );
};

const UpgradePlanPage = () => {
    const dispatch = useDispatch();
    const studio = useAppSelector((state) => state.studioReducer.studio);
    const [plans, setPlans] = useState({});
    const [tab, setTab] = useState(PLAN_TYPE.MONTH);
    const [discountMax, setDiscountMax] = useState(0);
    const fetchPlanList = async () => {
        let planObj = {
            [PLAN_TYPE.YEAR]: [],
            [PLAN_TYPE.MONTH]: [],
        };

        await PlanApi.getClientList().then((data) => {
            let discount = 0;
            for (const plan of data) {
                if (plan.discount > discount) {
                    discount = plan.discount;
                }
                if (plan.type == 'yearly') {
                    planObj[PLAN_TYPE.YEAR].push(plan);
                } else {
                    planObj[PLAN_TYPE.MONTH].push(plan);
                }
            }
            setDiscountMax(discount);
            setPlans(planObj);
        });
    };

    useEffect(() => {
        fetchPlanList();
    }, []);

    const onSubmit = async (value) => {
        try {
            const link = await StripeApi.subscription({
                priceId: value.priceId,
                planId: value.id,
                userId: studio?.id,
                email: studio?.email,
                callbackUrl: window.location.href,
            });
            window.location.assign(link as string);
        } catch (error) {
            toast.error(error);
        }
    };

    const handleViewDetail = async () => {
        const link = await StripeApi.customer({
            callbackUrl: window.location.href,
        });
        window.location.assign(link as string);
    };

    const handleDestroy = async () => {
        await StripeApi.destroy().then((data) => {
            fetchPlanList();
            dispatch(setStudio(data));
        });
    };

    const features = [
        {
            label: '埋め込みリリース',
            values: [
                { label: '✖', show: false },
                { label: '✖', show: false },
                { label: true, show: false },
            ],
        },
        {
            label: 'ユーザー課金',
            values: [
                { label: '✖', show: false },
                { label: '✖', show: false },
                { label: true, show: false },
            ],
        },
        {
            label: '起動キューブ',
            values: [
                { label: '', show: false },
                { label: '', show: false },
                { label: true, show: false },
            ],
        },
        {
            label: 'Contetnts数ラボ',
            values: [
                { label: '1', show: false },
                { label: '無制限', show: false },
                { label: '無制限', show: false },
            ],
        },
        {
            label: 'Myロイド',
            values: [
                { label: '1', show: false },
                { label: '無制限', show: false },
                { label: '無制限', show: false },
            ],
        },
        {
            label: 'Scenario数(roid,tool)',
            values: [
                { label: '無制限', show: false },
                { label: '無制限', show: false },
                { label: '無制限', show: false },
            ],
        },
        {
            label: 'ワークフロー',
            values: [
                { label: '', show: false },
                { label: '', show: false },
                { label: '', show: false },
            ],
        },
        {
            label: '動画生成',
            values: [
                { label: '', show: false },
                { label: '', show: false },
                { label: '', show: false },
            ],
        },
        {
            label: 'SNS連携',
            values: [
                { label: '', show: false },
                { label: '', show: false },
                { label: '', show: false },
            ],
        },
        {
            label: '起動あたり',
            values: [
                { label: '', show: false },
                { label: '', show: false },
                { label: '', show: false },
            ],
        },
        {
            label: '音声合成＆音声入力',
            values: [
                { label: '', show: false },
                { label: '', show: false },
                { label: '', show: false },
            ],
        },
    ];

    const plansBtn = [{ name: 'フリー' }, { name: 'プラス' }, { name: 'プロ' }];

    const hanleDiscount = () => {
        const newPlans = plans[tab] || [];
        let discount = 0;
        for (const plan of newPlans) {
            if (plan.discount > discount) {
                discount = plan.discount;
            }
        }
        setDiscountMax(discount);
    };

    useEffect(() => {
        hanleDiscount();
    }, [tab]);
    return (
        <>
            <NextSeo title="Pricing plans | From free plans to enterprise solutions" />
            <div className="px-[50px] py-[32px] bg-[#e9e7e771] pricing">
                <div className="text-center m-auto my-[24px] w-[800px] font-[500] text-[60px]">
                    プランをお選びください。
                </div>
                <div className="relative border-[2px] m-auto border-solid border-black flex items-start justify-between w-[324px] p-1 rounded-[8px]">
                    <div
                        className={classNames(
                            'absolute bg-black rounded-[8px] h-[40px] w-[150px] transition-transform duration-300',
                            {
                                'translate-x-0': tab === PLAN_TYPE.MONTH,
                                'translate-x-[calc(100%+12px)]': tab === PLAN_TYPE.YEAR,
                            }
                        )}
                    />
                    <button
                        onClick={() => setTab(PLAN_TYPE.MONTH)}
                        className={classNames(
                            'relative z-10 min-w-[150px] cursor-pointer border-none bg-transparent text-[16px] h-[40px] rounded-[8px] transition-colors duration-300',
                            {
                                'text-white': tab === PLAN_TYPE.MONTH,
                                'text-black': tab === PLAN_TYPE.YEAR,
                            }
                        )}
                    >
                        月間
                    </button>
                    <button
                        onClick={() => setTab(PLAN_TYPE.YEAR)}
                        className={classNames(
                            'relative z-10 min-w-[150px] cursor-pointer border-none bg-transparent h-[40px] text-[16px] rounded-[8px] transition-colors duration-300',
                            {
                                'text-white': tab === PLAN_TYPE.YEAR,
                                'text-black': tab === PLAN_TYPE.MONTH,
                            }
                        )}
                    >
                        年間
                    </button>
                </div>
                <div className="h-[50px] pt-[24px] text-center mb-[48px] font-[700] text-[20px]">
                    {discountMax ? `期間限定オファー最大 ${discountMax}% オフ` : ''}
                </div>
                <div className="grid grid-cols-4 gap-4">
                    {plans[tab]?.map((plan, index) => (
                        <div key={index} className="p-[24px] bg-white rounded-[12px]">
                            <div>
                                <p className="text-center text-[16px] font-[600]">{getPlanName(plan.name)}</p>
                            </div>
                            <div className="h-[1px] bg-[#ccc]"></div>
                            <div>
                            <div className="text-center text-[#9c9c9c] text-[14px] h-[22px] font-[400] mb-[48px] mt-5">
                                    {plan.description}
                                </div>
                                <div className="my-2">
                                    {plan?.discount > 0 && (
                                        <div>
                                            <span className="text-[30px] text-slate-300 line-through">￥{plan.amount}</span>
                                            <span className="ml-5 text-xs text-red-600 font-bold">{plan?.discount}%割引</span>
                                        </div>
                                    )}

                                    {plan?.discount > 0 ? (
                                        <div className="text-[30px] text-black">
                                            ￥{Math.floor((plan.amount * plan?.discount) / 100)}
                                        </div>
                                    ) : (
                                        <div className="text-[30px] text-black">￥{plan.amount}</div>
                                    )}

                                    <div className="text-slate-400"> {getTimeLabel(plan?.interval)}</div>
                                    <div className="text-slate-400"> {getTimeLabelV2(plan?.type)}</div>
                                </div>
                                <div className="mb-[32px]">
                                    {!plan.isSelected ? (
                                        <Button name={getPlanName(plan.name)} onSubmit={() => onSubmit(plan)} />
                                    ) : (
                                        <div className="grid grid-cols-2 gap-2">
                                            <button
                                                onClick={() => handleViewDetail()}
                                                className="w-full rounded-[8px] border-none cursor-pointer bg-blue-500 font-[500] text-white flex items-center justify-center h-[52px]"
                                            >
                                                情報を見る
                                            </button>
                                            <button
                                                onClick={() => handleDestroy()}
                                                className="w-full rounded-[8px] border-none cursor-pointer bg-red-500 font-[500] text-white flex items-center justify-center h-[52p]"
                                            >
                                                キャンセル
                                            </button>
                                        </div>
                                    )}
                                </div>
                                <div className="h-[1px] bg-[#ccc]"></div>
                                <div className="mt-[32px]">
                                    {plan?.benefits?.map((item, index) => (
                                        <div key={index} className="flex items-center justify-center mb-[8px]">
                                            <div>
                                                <FaCheck className="mr-[12px]" />
                                            </div>
                                            <span className="flex-1 text-[14px] font-[400]">{item}</span>
                                            {item.info && <PiWarningCircleLight size={24} />}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="overflow-x-scroll hide-scrollbar">
                    <div className="min-w-[1000px]">
                        <div className="flex items-center justify-end h-[75px] gap-8 mt-[100px] mb-[32px]">
                            {plansBtn.map((plan, index) => (
                                <div key={index} className="w-[200px]">
                                    <p className="text-center mb-[12px] font-[700]">{plan.name}</p>
                                    <Button name={plan.name} />
                                </div>
                            ))}
                        </div>
                        {features.map((feature, index) => (
                            <div key={index}>
                                <div className="flex items-center justify-end h-[75px] gap-8">
                                    <div className="flex-1 min-w-[250px] flex items-center">{feature.label}</div>
                                    {feature.values.map((value, idx) => (
                                        <div className="min-w-[200px] justify-center flex items-center" key={idx}>
                                            {value.label === true ? <FaCheck size={12} /> : value.label}
                                            {value.show && <PiWarningCircleLight size={24} className="ml-[12px]" />}
                                        </div>
                                    ))}
                                </div>
                                <div className="h-[1px] bg-[#ccc]" />
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </>
    );
};

export default UpgradePlanPage;
