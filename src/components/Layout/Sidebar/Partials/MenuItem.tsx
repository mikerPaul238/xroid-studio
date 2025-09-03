import { ListItemButton, ListItemIcon, ListItemText } from '@mui/material';
import { memo, ReactNode, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import PageTransferConfirmationDialog from '@src/components/DialogCustom/PageTransferConfirmationDialog';
import { useSetAtom } from 'jotai';
import { openDialogStructAtom } from '@src/store/atom/openDialogStruct.atom';
import { useQueryClient } from '@tanstack/react-query';
import { fetchOwnerStudios } from '@src/common/fetchOwnerStudios';
import classNames from 'classnames';
import { Tooltip } from 'antd';
import LookIcon from '@src/components/Icons/LookIcon';
import { useAppSelector } from '@src/redux/store';

type ItemMenuProps = {
    icon?: ReactNode | any;
    name: string;
    path: string;
    open?: boolean;
    locks?: String[];
};

const MenuItem = ({ icon: Icon, name, open, path, locks }: ItemMenuProps) => {
    const router = useRouter();
    const [isShowDialog, setIsShowDialog] = useState<boolean>(false);
    const setOpenDialogStruct = useSetAtom(openDialogStructAtom);
    const queryClient = useQueryClient();
    const studio = useAppSelector((state) => state.studioReducer.studio);

    const isLooked = useMemo(() => {
        return locks.includes(studio?.plan);
    }, [studio, locks]);

    const isActive = useMemo(() => {
        return router.asPath === path || router.asPath.startsWith(path);
    }, [path, router]);

    // Prefetch and only useQuery fetch when click link after 10s
    const prefetchOwnerStudios = async () => {
        await queryClient.prefetchQuery({
            queryKey: ['ownerStudios'],
            queryFn: fetchOwnerStudios,
            staleTime: 10000,
        });
    };

    return (
        <>
            <Link
                href={path}
                onClick={(e) => {
                    if (path === '/enecolors') prefetchOwnerStudios().then();
                    setOpenDialogStruct(false);
                    if (window['isDirtyChapter']) {
                        e.preventDefault();
                        setIsShowDialog(true);
                    }
                }}
            >
                <Tooltip placement="right" title={!open && name}>
                    <ListItemButton
                        sx={{ pl: 2.5 }}
                        className={classNames('!hover:bg-blue-100 pl-[16px]', {
                            '!text-[#1976D2] !bg-blue-100': isActive,
                            disable: isLooked,
                        })}
                    >
                        {Icon && (
                            <ListItemIcon sx={{ minWidth: 40 }}>
                                <Icon fill={isActive ? '#1976D2' : '#757575'} size={22} />
                            </ListItemIcon>
                        )}
                        <ListItemText primary={name} sx={{ opacity: open ? 1 : 0, transition: '300ms' }} />
                        {isLooked && <LookIcon className="w-4 h-4" />}
                    </ListItemButton>
                </Tooltip>
            </Link>
            {isShowDialog && (
                <PageTransferConfirmationDialog
                    open={isShowDialog}
                    setOpen={setIsShowDialog}
                    onClickTextButton={() =>
                        router.push(path).then((e) => {
                            setIsShowDialog(false);
                            window['isDirtyChapter'] = false;
                        })
                    }
                    onClickContainedButton={() => setIsShowDialog(false)}
                    title={'保存せずにページを移動しようとしています。'}
                    content={'このままページを移動すると変更内容が保存されません。'}
                    titleTextButton={'移動する'}
                    titleContainedButton={'ページに戻る'}
                />
            )}
        </>
    );
};

export default memo(MenuItem);
