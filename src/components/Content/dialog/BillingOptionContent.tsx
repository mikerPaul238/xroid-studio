import Button from '@mui/material/Button';
import React, { SetStateAction, useMemo } from 'react';
import { PLAN_TYPES } from '@src/constants/plan';
import classNames from 'classnames';
import { useAppSelector } from '@src/redux/store';
import CubeIcon from '@src/components/Icons/CubeIcon';
import LookIcon from '@src/components/Icons/LookIcon';

interface Props {
    setOpenBilling: React.Dispatch<SetStateAction<boolean>>;
    cube: number;
    courseId?: string;
    className?: string;
}

export const BillingOptionContent = ({ setOpenBilling, cube, courseId, className }: Props) => {
    const studio = useAppSelector((state) => state.studioReducer.studio);

    const isLocked = useMemo(() => {
        return [PLAN_TYPES.FREE, PLAN_TYPES.PLUS].includes(studio?.plan);
    }, [studio]);

    return (
        <div className={classNames('flex flex-col items-center flex-auto max-w-max', className)}>
            <Button
                className={classNames('px-5 py-1', {
                    disable: isLocked,
                })}
                disabled={isLocked || courseId === 'create'}
                variant="contained"
                color="warning"
                startIcon={<CubeIcon className="w-[18px] h-[18px]" />}
                endIcon={isLocked && <LookIcon className="w-4 h-4" />}
                onClick={() => {
                    setOpenBilling(true);
                }}
            >
                課金設定一覧
            </Button>
        </div>
    );
};
