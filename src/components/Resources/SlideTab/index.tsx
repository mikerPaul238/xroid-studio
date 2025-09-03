import React, { useEffect, useState } from 'react';
import { Button, Grid, LinearProgress, Popover, Tab, Typography } from '@mui/material';
import SlideApi from '@src/common/commonApis/slideApi';
import { sortBy } from 'lodash';
import { toast } from 'react-toastify';
import ListSlide from './ListSlide';
import FolderSlide from './FolderSlide';
import CreateSlideModal from '../Modals/CreateSlideModal';
import { SORT_OPSTIONS, TITLE_KEY } from '@src/common/constants/sortBy';
import { ISlide, ISort } from '@src/types/slide';
import DeleteConfirmModal from '@src/components/Common/Modals/DeleteConfirmModal';

interface Props {}

function SlideTab({}: Props) {
    const [displayType, setDisplayType] = useState(false);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [isOpenCreate, setIsOpenCreate] = useState<boolean>(false);
    const [sortType, setSortType] = useState<ISort>(SORT_OPSTIONS[0]);
    const [slideActive, setSlideActive] = useState<ISlide | null>(null);
    const [slides, setSlides] = useState<ISlide[]>([]);

    const [anchorEl, setAnchorEl] = React.useState<HTMLButtonElement | null>(null);

    const handleClick = (event: any) => {
        setAnchorEl(event.currentTarget);
    };

    const handleClose = () => {
        setAnchorEl(null);
    };

    const open = Boolean(anchorEl);
    const id = open ? 'simple-popover' : undefined;

    const getListSlides = async () => {
        setIsLoading(true);
        try {
            let data = await SlideApi.getAll();
            let dataSort = sortBy(data.slides, function (dateObj) {
                return sortType.key === TITLE_KEY ? dateObj?.title : new Date(dateObj.createdAt);
            });
            let linkApiCall = [];
            dataSort.map((val) => {
                linkApiCall.push(SlideApi.getThumbByPresentationId(val.presentationId));
            });
            Promise.all(linkApiCall)
                .then((dataApi) => {
                    setSlides(mrArray(dataSort, dataApi));
                })
                .finally(() => setIsLoading(false));
        } catch (err) {
            setIsLoading(false);
            console.log(err);
        }
    };

    const mrArray = (arr1, arr2) => {
        const mergedArr = [];

        arr1.forEach((obj1) => {
            const obj2 = arr2.find((o) => o.presentationId === obj1.presentationId);
            if (obj2) {
                const mergedObj = { ...obj1, ...obj2 };
                mergedArr.push(mergedObj);
            } else {
                mergedArr.push(obj1);
            }
        });

        arr2.forEach((obj2) => {
            const obj1 = arr1.find((o) => o.presentationId === obj2.presentationId);
            if (!obj1) {
                mergedArr.push(obj2);
            }
        });
        return mergedArr;
    };

    const handleDelete = async (id?: string) => {
        if (id) {
            await SlideApi.remove(id)
                .then(async ({ data }) => {
                    await getListSlides();
                    toast.success(data?.message, { autoClose: 3000 });
                })
                .catch((error) => {
                    toast.error(error, { autoClose: 3000 });
                })
                .finally(() => {
                    setSlideActive(null);
                });
        }
    };

    useEffect(() => {
        if (slides?.length > 0) {
            let dataSort = sortBy(slides, function (dateObj) {
                return sortType.key === TITLE_KEY ? dateObj?.title : new Date(dateObj.createdAt);
            });
            setSlides(dataSort);
        }
    }, [sortType]);

    useEffect(() => {
        getListSlides();
    }, []);

    if (isLoading || (slides === null && !isLoading)) return <LinearProgress />;

    return (
        <>
            <Grid className={'w-full text-black relative'}>
                <Grid className={`mx-7 mt-10`}>
                    <Grid container className={``}>
                        <Grid item xs={12} className={`mb-4`}>
                            <Button variant={`contained`} onClick={() => setIsOpenCreate(true)}>
                                <img src="/icons/add-slide.svg" className={`mr-2`} alt="" />
                                スライドを追加
                            </Button>
                        </Grid>

                        <Grid item xs={12} md={7}>
                            <span>最近使用したプレゼンテーション</span>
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
                                <div>
                                    <img
                                        aria-describedby={id}
                                        className={`mx-2 mt-1 cursor-pointer`}
                                        onClick={(e) => handleClick(e)}
                                        src="/icons/sortAZ.svg"
                                        alt=""
                                    />
                                    <Popover
                                        id={id}
                                        open={open}
                                        onClick={handleClose}
                                        anchorEl={anchorEl}
                                        onClose={handleClose}
                                        anchorOrigin={{
                                            vertical: 'bottom',
                                            horizontal: 'left',
                                        }}
                                    >
                                        {SORT_OPSTIONS.map((sort, index) => {
                                            return (
                                                <div key={index} className={`flex cursor-pointer hover:bg-gray-100`}>
                                                    {sortType.key === sort.key ? (
                                                        <img src="/icons/check.svg" alt="" className={`ml-2`} />
                                                    ) : (
                                                        <div className={`w-6 h-1 ml-2`}></div>
                                                    )}

                                                    <Typography onClick={() => setSortType(sort)} sx={{ p: 2 }}>
                                                        {sort.label}
                                                    </Typography>
                                                </div>
                                            );
                                        })}
                                    </Popover>
                                </div>
                            </Grid>
                        </Grid>
                    </Grid>
                </Grid>
                {slides?.length > 0 ? (
                    <Grid className={`mb-7`}>
                        {displayType ? (
                            <ListSlide data={slides} sortType={sortType} onSelect={setSlideActive} />
                        ) : (
                            <FolderSlide data={slides} onSelect={setSlideActive} />
                        )}
                    </Grid>
                ) : (
                    <div className="absolute flex items-center justify-center h-12 font-semibold right-8 left-8">
                        スライドのデータがございません。
                    </div>
                )}
            </Grid>
            <CreateSlideModal isOpen={isOpenCreate} onClose={() => setIsOpenCreate(false)} onRefresh={getListSlides} />
            {Boolean(slideActive?.id) && (
                <DeleteConfirmModal
                    title={'スライドを削除しますか？'}
                    open={Boolean(slideActive?.id)}
                    onClose={() => setSlideActive(null)}
                    onSubmit={() => handleDelete(slideActive?.id)}
                />
            )}
        </>
    );
}

export default React.memo(SlideTab);
