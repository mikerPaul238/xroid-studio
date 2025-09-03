import Toolbar from '@mui/material/Toolbar';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import MuiAppBar, { AppBarProps as MuiAppBarProps } from '@mui/material/AppBar';
import React, { useEffect, useMemo, useState } from 'react';
import { styled } from '@mui/material/styles';
import { useRouter } from 'next/router';
import { Avatar, MenuItem, Popover } from '@mui/material';
import axios from 'axios';
import { LOGOUT_URL } from '@src/auth/urls';
import { removeAllTokens } from '@src/auth/removeAllTokens';
import { useAtom, useAtomValue } from 'jotai';
import ShareLink from '@src/components/ShareLink';
import { selectedFolderAtom } from '@src/store/atom/selectedFolder.atom';
import { useTitle } from '@src/hooks/useTitle';
import SaveButton from './SaveButton';
import { contentAtom } from '@src/store/atom/contents.atom';
import { useChapterAtom } from '@src/hooks/useChapterById';
import EnvButtonWithMenu from '@src/components/EnvButton/EnvButtonWithMenu';
import { isProd } from '@src/configs/constants';
import { getPlanName } from '@src/utils/studio';
import { PLAN_TYPES } from '@src/constants/plan';
import { useAppSelector } from '@src/redux/store';
import CubeCurrent from './CubeCurrent';
import { useDispatch } from 'react-redux';
import { setLoadingGlobal } from '@src/redux/features/loadingSlice';
import classNames from 'classnames';
import { toast } from 'react-toastify';
import { LuLogOut } from 'react-icons/lu';
import EnterpriseSetting from './EnterpriseSetting';
import { AiFillLock } from 'react-icons/ai';
import ChangePasswordModal from '../Modal/ChangePassword';
import { signOut } from 'firebase/auth';
import { auth } from '@src/configs/firebase';

const drawerWidth = 240;

interface AppBarProps extends MuiAppBarProps {
    open?: boolean;
}

const AppBar = styled(MuiAppBar, {
    shouldForwardProp: (prop) => prop !== 'open',
})<AppBarProps>(({ theme, open }) => ({
    zIndex: theme.zIndex.drawer + 1,
    background: 'white',
    transition: theme.transitions.create(['width', 'margin'], {
        easing: theme.transitions.easing.sharp,
        duration: theme.transitions.duration.leavingScreen,
    }),
    ...(open && {
        marginLeft: drawerWidth,
        width: `calc(100% - ${drawerWidth}px)`,
        transition: theme.transitions.create(['width', 'margin'], {
            easing: theme.transitions.easing.sharp,
            duration: theme.transitions.duration.enteringScreen,
        }),
    }),
}));

type Props = {};

function Header({}: Props) {
    const router = useRouter();
    const [anchorEl, setAnchorEl] = React.useState<HTMLButtonElement | null>(null);
    const [isShare, setIsShare] = useState(false);
    const [, setSelectedFolder] = useAtom(selectedFolderAtom);
    const title = useTitle();
    const [isSaveButtonShowed, setIsSaveButtonShowed] = useState(false);
    const [oldChapterId, setOldChapterId] = useState(router.query?.createChapter);
    const studio = useAppSelector((state) => state.studioReducer.studio);
    const user = useAppSelector((state) => state.authReducer.user);
    const dispatch = useDispatch();
    const loading = useAppSelector((state) => state.loadingReducer.loading);
    const [isChangePassword, setIsChangePassword] = useState(false);

    useEffect(() => {
        if (router.query?.createChapter !== oldChapterId) {
            setOldChapterId(router.query?.createChapter);
        }
    }, [router.query?.createChapter]);

    const handleOpen = (event: React.MouseEvent<HTMLButtonElement>) => {
        setAnchorEl(event.currentTarget);
    };

    const handleClose = () => {
        setAnchorEl(null);
    };

    const open = Boolean(anchorEl);
    const id = open ? 'simple-popover' : undefined;
    const handleLogOut = async () => {
        handleClose();
        dispatch(setLoadingGlobal(true));
        await axios
            .post(LOGOUT_URL)
            .then(() => {
                signOut(auth);
                router.replace('/auth/login');
                setSelectedFolder({ id: null });
                removeAllTokens();
            })
            .catch((e) => {
                toast.error(e);
            })
            .finally(() => {
                dispatch(setLoadingGlobal(false));
            });
    };

    useEffect(() => {
        setIsSaveButtonShowed(!!router.query?.createChapter);
    }, [router.query?.createChapter]);

    const isEnterprise = useMemo(() => {
        return [PLAN_TYPES.ENTERPRISE].includes(studio?.plan);
    }, [studio]);

    return (
        <AppBar position="fixed" className="">
            <Toolbar className="flex justify-between min-h-[63px]">
                <Box className="flex flex-row justify-center items-center gap-4">
                    <label className="flex items-center justify-center gap-2 overflow-hidden text-lg font-bold text-black">
                        {isSaveButtonShowed ? (
                            <>
                                <img src={'/title.png'} alt={'title-img'} className={'w-8'} />
                                <HeaderTitle />
                            </>
                        ) : (
                            <>
                                <img src={'/title.png'} alt={'title-img'} className={'w-8'} />
                                {title}
                            </>
                        )}
                    </label>
                </Box>
                {isSaveButtonShowed && <SaveButton />}
                <div className="flex items-center gap-3  md:gap-5">
                    {!isProd() && (
                        <EnvButtonWithMenu
                            MenuItems={[
                                <MenuItem
                                    key={'mentoroid'}
                                    onClick={() =>
                                        window.open(
                                            process.env.NEXT_PUBLIC_MENTOROID_API + '/docs',
                                            '_blank',
                                            'noopener, noreferrer'
                                        )
                                    }
                                >
                                    Mentoroid API
                                </MenuItem>,
                                <MenuItem
                                    key={'enecolor'}
                                    onClick={() =>
                                        window.open(
                                            process.env.NEXT_PUBLIC_ENECOLOR_API + '/docs',
                                            '_blank',
                                            'noopener, noreferrer'
                                        )
                                    }
                                >
                                    Enecolor API
                                </MenuItem>,
                                <MenuItem
                                    key={'MENTOROID_CONSOLE'}
                                    onClick={() =>
                                        window.open(
                                            process.env.NEXT_PUBLIC_MENTOROID_CONSOLE_URL,
                                            '_blank',
                                            'noopener, noreferrer'
                                        )
                                    }
                                >
                                    Mentoroid Console
                                </MenuItem>,
                                <MenuItem
                                    key={'GENIAM_CONSOLE'}
                                    onClick={() =>
                                        window.open(
                                            process.env.NEXT_PUBLIC_GENIAM_CONSOLE_URL,
                                            '_blank',
                                            'noopener, noreferrer'
                                        )
                                    }
                                >
                                    Geniam Console
                                </MenuItem>,
                            ]}
                        />
                    )}
                    {/** cube */}
                    {!isEnterprise && <CubeCurrent />}
                    {/** plan text */}
                    {studio && <div className="text-darkBlue">{getPlanName(studio?.plan)}</div>}
                    {/** kuden setting */}
                    {isEnterprise && <EnterpriseSetting />}
                    <IconButton onClick={handleOpen}>
                        <Avatar className="w-[34px] h-[34px]" src={user?.photoURL} />
                    </IconButton>
                </div>
            </Toolbar>
            {isShare && <ShareLink open={isShare} setOpen={setIsShare} />}
            <Popover
                id={id}
                open={open}
                anchorEl={anchorEl}
                onClose={handleClose}
                anchorOrigin={{
                    vertical: 'bottom',
                    horizontal: 'left',
                }}
            >
                <div className="flex items-center p-3">
                    <Avatar className={'mr-3'} src={user?.photoURL} />
                    <span>{user?.email}</span>
                </div>
                <div className="h-[1px] bg-[#cccccc]" />
                <div
                    className={classNames('flex items-center p-3 gap-2 cursor-pointer hover:opacity-70', {
                        disable: loading,
                    })}
                    onClick={() => {
                        handleClose();
                        setIsChangePassword(true);
                    }}
                >
                    <AiFillLock size={25} />
                    <span>パスワード変更</span>
                </div>
                <div
                    className={classNames('flex items-center p-3 gap-2 cursor-pointer hover:opacity-70', {
                        disable: loading,
                    })}
                    onClick={handleLogOut}
                >
                    <LuLogOut size={25} />
                    <span>ログアウト</span>
                </div>
            </Popover>

            <ChangePasswordModal open={isChangePassword} onClose={setIsChangePassword} />
        </AppBar>
    );
}

const HeaderTitle = () => {
    const content = useAtomValue(contentAtom);
    const [chapter] = useChapterAtom();
    const router = useRouter();
    const onToContent = () => {
        router.push(`/contents/${content?.id}`);
    };

    return (
        <div className="text-sm breadcrumbs !p-0 max-w-[30vw] overflow-hidden scrollbar-hide">
            <ul className={'m-0'}>
                {/* append content thumbnail */}

                <li onClick={onToContent} className="m-0">
                    <a className={'flex gap-1'}>
                        {content?.thumbnail && <img src={content.thumbnail} width={40} height="auto" alt="content" />}
                        <div className="truncate max-w-[150px]">{content?.title}</div>
                    </a>
                </li>
                <li>
                    <div className="flex flex-col line-clamp-1 break-all">
                        {router.query?.createChapter !== 'createChapter' ? chapter?.title : null}
                    </div>
                </li>
            </ul>
        </div>
    );
};

export default React.memo(Header);
