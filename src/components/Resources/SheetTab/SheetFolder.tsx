import { Grid, Tooltip } from '@mui/material';
import { ISheet } from '@src/types/sheet';
import { zoneDateSlash } from 'common/dayJs/format';
import { FC } from 'react';

interface Props {
    data: ISheet[];
    onSelect: (value: ISheet) => void;
}

const SheetFolder: FC<Props> = ({ data, onSelect }) => {
    return (
        <Grid container>
            {data?.length > 0 &&
                data.map((item, index) => {
                    return (
                        <Grid key={'list' + index} item sm={12} lg={3} md={4}>
                            <Grid className={`bg-white m-5 rounded`}>
                                <div>
                                    <img
                                        src="/images/google-sheet.svg"
                                        alt=""
                                        className="object-contain w-full aspect-[1.8/1] pt-2"
                                    />
                                </div>
                                {/* <Tooltip title={item?.title}> */}
                                <Grid className={`m-2 font-medium text-xl cursor-pointer line-clamp-1`}>
                                    {item?.title}
                                </Grid>
                                {/* </Tooltip> */}
                                <Grid className={`flex relative px-2 pb-2`}>
                                    <Grid className={`mx-1 font-light text-xs text-lightGray1 my-auto`}>
                                        {zoneDateSlash(item?.createdAt)}
                                    </Grid>
                                    <div className={`absolute right-2`}>
                                        <img
                                            className={`hover:bg-gray-100 cursor-pointer`}
                                            onClick={() => onSelect(item)}
                                            src="/icons/trash-icon.svg"
                                            alt=""
                                        />
                                    </div>
                                </Grid>
                            </Grid>
                        </Grid>
                    );
                })}
        </Grid>
    );
};

export default SheetFolder;
