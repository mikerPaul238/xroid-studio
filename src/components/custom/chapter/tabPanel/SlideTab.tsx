import React, { useMemo } from 'react';
import Button from '@mui/material/Button';
import FolderCustom from '@src/components/custom/FolderCustom';
import { useAtom } from 'jotai';
import { topLeftMenuOpen } from '@src/store/atom/useTopLeftMenuOpen';
import LookIcon from '@src/components/Icons/LookIcon';
import classNames from 'classnames';
import { useAppSelector } from '@src/redux/store';
import { PLAN_TYPES } from '@src/constants/plan';

type props = {
    isLoading: boolean;
    dataSlides: Array<any>;
    setIdDelete: React.Dispatch<React.SetStateAction<{ id: ''; title: '' }>>;
    setIsModalAdd;
    setOpenActionDialog: React.Dispatch<React.SetStateAction<boolean>>;
    setOpenShowDialog: React.Dispatch<React.SetStateAction<boolean>>;
    setOpenThumbDialog: React.Dispatch<React.SetStateAction<boolean>>;
    setOpenThumbRangeDialog: React.Dispatch<React.SetStateAction<boolean>>;
    isShowModal: boolean;
    fixed: boolean;
};

function SlideTab({
    isLoading,
    dataSlides,
    setIsModalAdd,
    // setOpenActionDialog,
    setIdDelete,
    // setOpenShowDialog,
    setOpenThumbDialog,
    // setOpenThumbRangeDialog,
    isShowModal = false,
    fixed = false,
}: props) {
    const [openTopLeftMenu] = useAtom(topLeftMenuOpen);
    const innerWidth = window.innerWidth;
    const checkScreen = innerWidth > 1665;

    const studio = useAppSelector((state) => state.studioReducer.studio);

    const isLooked = useMemo(() => {
        return [PLAN_TYPES.FREE].includes(studio?.plan);
    }, [studio]);

    return (
        <div className={'w-full text-center'}>
            {openTopLeftMenu ? (
                <>
                    <div className={`pb-5 w-full`}>
                        <Button
                            disabled={isLoading || !dataSlides.length}
                            variant="contained"
                            endIcon={isLooked && <LookIcon className="w-4 h-4" />}
                            className={classNames('mb-2 text-[10px]', {
                                disable: isLooked,
                                'text-[14px] w-[250px]': checkScreen,
                                'w-[125px]': fixed,
                                'w-[150px]': !fixed,
                            })}
                            onClick={() => !isLooked && setOpenThumbDialog(true)}
                        >
                            サムネイル
                        </Button>
                        <br />
                    </div>
                </>
            ) : (
                <div className={`pb-5 w-full ${isShowModal ? 'pr-[60px] 2xl:pl-[110px]' : ''}`}>
                    <Button
                        disabled={isLoading || !dataSlides.length}
                        variant="contained"
                        endIcon={isLooked && <LookIcon className="w-4 h-4" />}
                        className={classNames('mb-2 text-[10px] 2xl:text-[14px] w-[150px] 2xl:w-[270px]', {
                            disable: isLooked,
                        })}
                        onClick={() => !isLooked && setOpenThumbDialog(true)}
                    >
                        サムネイル
                    </Button>
                    <br />
                </div>
            )}

            {!isLooked && <FolderCustom data={dataSlides} setIsModalAdd={setIsModalAdd} setIdDelete={setIdDelete} />}
        </div>
    );
}

export default SlideTab;
