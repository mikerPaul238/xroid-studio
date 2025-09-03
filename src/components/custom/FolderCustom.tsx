import React from 'react';
import { Grid, Tooltip } from '@mui/material';

import { zoneDateSlash } from '../../../common/dayJs/format';
import { SlidePageThumb } from '@src/components/base/img/imgSlide';
import { FiTrash2 } from 'react-icons/fi';

function FolderCustom({ data, setIsModalAdd, setIdDelete }: any) {
    return (
        <div className="grid grid-cols-2 gap-2 px-2">
            {data?.length > 0 &&
                data.map((item: any, index: number) => {
                    return (
                        <div key={index} className="col-span-1">
                            <Grid className={`bg-white border rounded border-solid border-gray-200 relative group`}>
                                <Grid>
                                    <SlidePageThumb pageThumbnail={item?.image} className={`w-full`} />
                                </Grid>
                                <Tooltip title={item?.title}>
                                    <Grid className={`m-2 font-medium text-xs line-clamp-1`}>{item?.title}</Grid>
                                </Tooltip>
                                <Grid className={`flex relative px-2 pb-2 items-center`}>
                                    <img className={`w-3`} src="/icons/rectangle.svg" alt="" />
                                    <img className={`mx-1 w-3`} src="/icons/users.svg" alt="" />
                                    <Grid className={`mx-1 font-light text-[10px] text-lightGray1 my-auto`}>
                                        {zoneDateSlash(item?.createdAt)}
                                    </Grid>
                                </Grid>

                                <div 
                                    onClick={() => setIdDelete({ id: item?.id, title: item?.title })}
                                    className='absolute top-0 right-0 flex items-center justify-center w-6 h-6 rounded opacity-0 cursor-pointer bg-black/50 group-hover:opacity-100'>
                                    <FiTrash2 className='text-lg text-white' />
                                </div>
                            </Grid>
                        </div>
                    );
                })}
            <div className="col-span-2 my-2">
                <div className={`mx-auto cursor-pointer`} onClick={() => setIsModalAdd(true)}>
                    <img src="/images/scenario-template/plus_border.svg" alt="" />
                </div>
            </div>
        </div>
    );
}

export default FolderCustom;
