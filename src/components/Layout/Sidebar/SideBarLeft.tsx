import { Button, Divider, IconButton, MenuList } from '@mui/material';
import MuiDrawer from '@mui/material/Drawer';
import { CSSObject, styled, Theme } from '@mui/material/styles';
import React, { Fragment, ReactNode, useEffect, useMemo, useState } from 'react';
import { useAtom } from 'jotai';
import { topLeftMenuOpen } from '@src/store/atom/useTopLeftMenuOpen';
import { KeyboardDoubleArrowLeft, KeyboardDoubleArrowRight } from '@mui/icons-material';
import StudioSettingModal from '../Modal/StudioSettingModal';
import { CiEdit } from 'react-icons/ci';
import { Studio } from '@src/types/types';
import { useAppSelector } from '@src/redux/store';
import { NAV_SIDE_BAR } from '@src/constants/sidebar';
import Link from 'next/link';
import MenuItem from './Partials/MenuItem';
import classNames from 'classnames';
import WorkplaceIcon from '@src/components/Icons/WorkplaceIcon';
import { SIDE_BAR_MODE_KEY } from '@src/constants';
import { useDispatch } from 'react-redux';
import { setStudio } from '@src/redux/features/studioSlice';

const drawerWidth = 240;

const openedMixin = (theme: Theme): CSSObject => ({
    width: drawerWidth,
    transition: theme.transitions.create('width', {
        easing: theme.transitions.easing.sharp,
        duration: theme.transitions.duration.enteringScreen,
    }),
    overflowX: 'hidden',
});

const closedMixin = (theme: Theme): CSSObject => ({
    transition: theme.transitions.create('width', {
        easing: theme.transitions.easing.sharp,
        duration: theme.transitions.duration.leavingScreen,
    }),
    overflowX: 'hidden',
    width: `calc(${theme.spacing(7)} + 1px)`,
    [theme.breakpoints.up('sm')]: {
        width: `calc(${theme.spacing(8)} + 1px)`,
    },
});

const Drawer = styled(MuiDrawer, {
    shouldForwardProp: (prop) => prop !== 'open',
})(({ theme, open }) => ({
    width: drawerWidth,
    flexShrink: 0,
    whiteSpace: 'nowrap',
    boxSizing: 'border-box',
    zIndex: '10',
    '.MuiDrawer-paper': {
        paddingTop: 56,
        maxHeight: '93vh',
        [theme.breakpoints.up('sm')]: {
            paddingTop: 64,
        },
    },
    ...(open && {
        ...openedMixin(theme),
        '& .MuiDrawer-paper': openedMixin(theme),
    }),
    ...(!open && {
        ...closedMixin(theme),
        '& .MuiDrawer-paper': closedMixin(theme),
    }),
}));

type Props = {
    children?: ReactNode;
    setFullWidth?: React.Dispatch<React.SetStateAction<boolean>>;
};

const studioName = 'スタジオ名';
const studioLogo = '/icons/no-image-free.png';

const SideBarLeft = ({ children }: Props) => {
    const dispatch = useDispatch();
    const [open, setOpen] = useAtom(topLeftMenuOpen);
    const studio = useAppSelector((state) => state.studioReducer.studio);
    const [studioInfo, setStudioInfo] = useState<Studio>(null);
    const [openSettingStudioDialog, setOpenSettingStudioDialog] = useState<boolean>(false);

    const handleToggle = () => {
        setOpen(!open);
        localStorage.setItem(SIDE_BAR_MODE_KEY, JSON.stringify(!open));
    };

    useEffect(() => {
        const navMode = JSON.parse(localStorage.getItem(SIDE_BAR_MODE_KEY));
        setOpen(navMode ?? false);
    }, []);

    useEffect(() => {
        setStudioInfo(studio);
    }, [studio]);

    const navSidebar = useMemo(() => {
        return NAV_SIDE_BAR?.map((item) => {
            if (item.permissions.includes(studio?.plan)) return item;
        });
    }, [studio]);

    return (
        <>
            <div className={'text-black flex flex-col'}>
                <Drawer variant="permanent" open={open} className="hidden md:flex h-[80%]">
                    <Divider />
                    <div className="text-black items-center p-3 pb-0">
                        <IconButton onClick={handleToggle} sx={{ padding: '0px' }} className="flex-1">
                            {open ? <KeyboardDoubleArrowLeft /> : <KeyboardDoubleArrowRight />}
                        </IconButton>
                        {studioInfo && (
                            <div className="flex flex-col gap-4 items-center">
                                <Button className="" onClick={() => setOpenSettingStudioDialog(true)}>
                                    <img
                                        className={classNames('', {
                                            'w-full': open,
                                            'w-[60px]': !open,
                                        })}
                                        alt={'logo'}
                                        src={studioInfo?.avatar ? studioInfo?.avatar : studioLogo}
                                    />
                                </Button>
                                <div
                                    onClick={() => setOpenSettingStudioDialog(true)}
                                    className={classNames(
                                        'flex items-center font-bold text-center transition cursor-pointer',
                                        {
                                            'mb-4 opacity-100 text-[18px]': open,
                                            'mt-0 mb-0 opacity-0 text-[0px]': !open,
                                        }
                                    )}
                                >
                                    {studioInfo?.name ? studioInfo?.name : studioName}
                                    <CiEdit className="ml-2" size={16} />
                                </div>
                            </div>
                        )}
                    </div>
                    <MenuList
                        component="nav"
                        aria-labelledby="nested-list-subheader"
                        className={classNames('', {
                            open: open,
                            'no-open px-1': !open,
                        })}
                    >
                        <div>
                            {navSidebar.length > 0 &&
                                navSidebar?.map((item, index: number) => {
                                    return (
                                        <Fragment key={index}>
                                            {item && (
                                                <MenuItem
                                                    icon={item?.icon}
                                                    path={item?.path}
                                                    name={item?.name}
                                                    open={open}
                                                    locks={item.locks}
                                                />
                                            )}
                                        </Fragment>
                                    );
                                })}
                        </div>
                        {children}
                    </MenuList>
                </Drawer>
                <Link
                    href="https://workspace.geniam.com/invite/in_tR6PQsW1"
                    target="_blank"
                    className="fixed bottom-5 left-4 cursor-pointer flex gap-4 hover:text-blue-500"
                >
                    <WorkplaceIcon className="w-[20px] h-[20px]" />
                    <span
                        className={classNames('my-auto', {
                            hidden: !open,
                        })}
                    >
                        コミュニティ
                    </span>
                </Link>
            </div>
            {openSettingStudioDialog && (
                <StudioSettingModal
                    title="スタジオの設定"
                    studio={studio}
                    open={openSettingStudioDialog}
                    onClose={() => {
                        setOpenSettingStudioDialog(!openSettingStudioDialog);
                    }}
                    onChange={(value) => {
                        setStudioInfo(value);
                        dispatch(setStudio({ ...studio, ...value }));
                    }}
                />
            )}
        </>
    );
};

export default React.memo(SideBarLeft);
