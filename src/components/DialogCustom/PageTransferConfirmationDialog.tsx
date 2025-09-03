import React from 'react';
import Dialog from '@mui/material/Dialog';
import { Button, Result } from 'antd';

type Props = {
    open: boolean;
    setOpen: React.Dispatch<React.SetStateAction<boolean>>;
    onClickTextButton: () => void;
    onClickContainedButton: () => void;
    title: string;
    content: string;
    titleTextButton: string;
    titleContainedButton: string;
};

function PageTransferConfirmationDialog({
    open,
    setOpen,
    onClickTextButton,
    onClickContainedButton,
    title,
    content,
    titleTextButton,
    titleContainedButton,
}: Props) {
    return (
        <Dialog
            open={open}
            maxWidth="sm"
            onClose={() => setOpen(false)}
            aria-labelledby="alert-dialog-title"
            aria-describedby="alert-dialog-description"
        >
            <Result
                status="warning"
                title={<label className="text-base font-bold">{title}</label>}
                subTitle={content}
                extra={
                    <div className="flex justify-center	gap-3 ">
                        <Button type="default" onClick={onClickContainedButton}>
                            {titleContainedButton}
                        </Button>
                        <Button type="primary" onClick={onClickTextButton}>
                            {titleTextButton}
                        </Button>
                    </div>
                }
            />
        </Dialog>
    );
}

export default PageTransferConfirmationDialog;
