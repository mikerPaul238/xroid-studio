import React, { useEffect, useState } from 'react';
import { Button, Grid, LinearProgress, Popover, Tab, Typography } from '@mui/material';
import SheetApi from '@src/common/commonApis/sheetApi';
import SheetList from './SheetList';
import SheetFolder from './SheetFolder';
import CreateSheetModal from '../Modals/CreateSheetModal';
import { BaseDeleteModal } from '@src/components/base';
import { ISort } from '@src/types/slide';
import { SORT_OPSTIONS } from '@src/common/constants/sortBy';
import { toast } from 'react-toastify';
import { ISheet } from '@src/types/sheet';
import useSheets from '@src/hooks/useSheets';
import DeleteConfirmModal from '@src/components/Common/Modals/DeleteConfirmModal';

interface Props {}

function SheetTab({}: Props) {
    const [displayType, setDisplayType] = useState(false);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [isOpenCreate, setIsOpenCreate] = useState<boolean>(false);
    const [sortType, setSortType] = useState<ISort>(SORT_OPSTIONS[0]);
    const [sheetActive, setSheetActive] = useState<ISheet | null>(null);
    const [sheets, setSheets] = useState<ISheet[]>([]);
    const { refetch: refreshSheetData } = useSheets();

    const [anchorEl, setAnchorEl] = React.useState<HTMLButtonElement | null>(null);

    const open = Boolean(anchorEl);
    const id = open ? 'simple-popover' : undefined;

    const handleClick = (event: any) => {
        setAnchorEl(event.currentTarget);
    };

    const handleClose = () => {
        setAnchorEl(null);
    };

    const getListSheets = async () => {
        setIsLoading(true);
        try {
            const data = await SheetApi.getAll();

            setSheets(data?.data?.sheets ?? []);
        } catch (err) {
            console.log(err);
        } finally {
            setIsLoading(false);
        }
    };

    const handleDelete = async (id?: string) => {
        if (id) {
            await SheetApi.remove(id)
                .then(async ({ data }) => {
                    await getListSheets();
                    refreshSheetData();
                    toast.success(data?.message, { autoClose: 3000 });
                })
                .catch((error) => {
                    toast.error(error, { autoClose: 3000 });
                })
                .finally(() => {
                    setSheetActive(null);
                });
        }
    };

    useEffect(() => {
        getListSheets();
    }, []);

    if (isLoading || (sheets === null && !isLoading)) return <LinearProgress />;

    return (
        <>
            <Grid className={'w-full text-black relative'}>
                <Grid className={`mx-7 mt-10`}>
                    <Grid container className={``}>
                        <Grid item xs={12} className={`mb-4`}>
                            <Button
                                variant={`contained`}
                                className="items-center"
                                onClick={() => setIsOpenCreate(true)}
                            >
                                <img src="/images/google-sheet.svg" className={`mr-2 h-6`} alt="" />
                                スプレッドシートを追加
                            </Button>
                        </Grid>

                        <Grid item xs={12} md={7}>
                            <span>最近使用したスプレッドシート</span>
                        </Grid>
                        <Grid item xs={6} md={3}></Grid>
                        <Grid item xs={6} md={2}>
                            <Grid container justifyContent={'end'}>
                                <img
                                    className={`cursor-pointer`}
                                    onClick={() => setDisplayType(!displayType)}
                                    src={'/icons/' + (displayType ? 'listOutlineActive.svg' : 'listOutline.svg')}
                                    alt=""
                                />
                            </Grid>
                        </Grid>
                    </Grid>
                </Grid>
                {sheets?.length > 0 ? (
                    <Grid className={`mb-7`}>
                        {displayType ? (
                            <SheetList data={sheets} sortType={sortType} onSelect={setSheetActive} />
                        ) : (
                            <SheetFolder data={sheets} onSelect={setSheetActive} />
                        )}
                    </Grid>
                ) : (
                    <div className="absolute flex items-center justify-center h-12 font-semibold right-8 left-8">
                        スプレッドシートのデータがございません
                    </div>
                )}
            </Grid>
            <CreateSheetModal isOpen={isOpenCreate} onClose={() => setIsOpenCreate(false)} onRefresh={getListSheets} />
            {Boolean(sheetActive?.id) && (
                <DeleteConfirmModal
                    title={'スプレッドシートを削除しますか？'}
                    open={Boolean(sheetActive?.id)}
                    onClose={() => setSheetActive(null)}
                    onSubmit={() => handleDelete(sheetActive?.id)}
                />
            )}
        </>
    );
}

export default React.memo(SheetTab);
