import React, { useEffect, useState } from 'react';
import { Button, IconButton } from '@mui/material';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import Popper, { PopperPlacementType } from '@mui/material/Popper';
import Fade from '@mui/material/Fade';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import { Clear } from '@mui/icons-material';
import SeparateCustom from '@src/components/custom/SeparateCustom';
import isEqual from 'react-fast-compare';
import { Chapter } from '@src/types/types';

type Props = {
    chapter: Chapter;
    setChapter: React.Dispatch<Chapter>;
    oldChapter: Chapter;
    user_id: string;
};

function CollapseSeparateSetting({ chapter, setChapter, oldChapter, user_id }: Props) {
    const [openSeparate, setOpenSeparate] = useState<boolean>(false);
    const [anchorEl, setAnchorEl] = React.useState<HTMLButtonElement | null>(null);
    const [placement, setPlacement] = React.useState<PopperPlacementType>();
    const [draftChapter, setDraftChapter] = useState(chapter);

    useEffect(() => {
        if (chapter) {
            setDraftChapter(chapter);
        }
    }, [chapter]);

    const handleOpenSettingSeparate =
        (newPlacement: PopperPlacementType) => (event: React.MouseEvent<HTMLButtonElement>) => {
            setAnchorEl(event.currentTarget);
            setOpenSeparate((prev) => placement !== newPlacement || !prev);
            setPlacement(newPlacement);
        };

    const handleClosedSeparate = () => {
        setOpenSeparate(false);
        setChapter({
            ...chapter,
            separateSettings: chapter?.separateSettings,
        });
    };

    const onSubmitSeparate = () => {
        setOpenSeparate(false);
        setChapter({
            ...chapter,
            separateSettings: draftChapter?.separateSettings,
        });
    };

    return (
        <div className={'flex justify-items-center gap-4'}>
            <span className={'my-auto text-sm'}>別情報設定</span>
            <IconButton onClick={handleOpenSettingSeparate('bottom')}>
                {openSeparate ? <ArrowDropDownIcon className={'rotate-180'} /> : <ArrowDropDownIcon />}
            </IconButton>

            <Popper open={openSeparate} anchorEl={anchorEl} placement={placement} transition>
                {({ TransitionProps }) => (
                    <Fade {...TransitionProps} timeout={350}>
                        <Paper className={'bg-white relative'}>
                            <Typography sx={{ p: 2 }}>
                                <span className={'font-bold flex justify-center text-sm'}>別情報設定</span>
                                <IconButton className={'absolute top-2 right-2'} size={'small'}>
                                    <Clear onClick={() => handleClosedSeparate()} fontSize={'small'} />
                                </IconButton>
                                <SeparateCustom
                                    state={draftChapter}
                                    setState={setDraftChapter}
                                    user_id={user_id}
                                    forType={'chapter'}
                                />
                                <div className={'flex gap-2 justify-center'}>
                                    <Button variant={'outlined'} onClick={() => handleClosedSeparate()}>
                                        キャンセル
                                    </Button>
                                    <Button variant={'contained'} onClick={() => onSubmitSeparate()}>
                                        保存
                                    </Button>
                                </div>
                            </Typography>
                        </Paper>
                    </Fade>
                )}
            </Popper>
        </div>
    );
}

export default CollapseSeparateSetting;
