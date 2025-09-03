import React, { ReactNode } from 'react';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import { IoMdClose } from 'react-icons/io';
import { Button, DialogContentText } from '@mui/material';

interface Props {
    open: boolean;
    onClose: () => void;
    children?: ReactNode;
    onSubmit?: () => void;
    loading?: boolean;
    title?: string;
    width?: number;
}

const DialogBase = ({ children, open, onClose, loading = false, onSubmit, title, width }: Props) => {
    return (
        <Dialog
            open={open}
            onClose={onClose}
            aria-labelledby="alert-dialog-title"
            aria-describedby="alert-dialog-description"
            maxWidth="sm"
            fullWidth={true}
        >
            <DialogTitle id="alert-dialog-title" className="relative pb-3">
                <IoMdClose onClick={onClose} className="absolute top-2 right-4 cursor-pointer" />
                {title && <div className="text-center">{title}</div>}
            </DialogTitle>

            <DialogContent>
                <DialogContentText id="alert-dialog-description" className="pr-2 pl-4 flex flex-col gap-3 text-black">
                    {children}
                </DialogContentText>
            </DialogContent>

            <DialogActions className="flex justify-items-center mx-auto">
                <Button onClick={onSubmit} autoFocus disabled={loading} variant="contained" className="w-[200px]">
                    保存
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default DialogBase;
