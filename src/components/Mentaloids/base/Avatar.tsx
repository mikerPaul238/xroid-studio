import { Avatar as MuiAvatar, AvatarProps as MuiAvatarProps } from '@mui/material';
import React, { ReactNode } from 'react';
import classNames from 'classnames';

type AvatarProps = MuiAvatarProps & {
    isBorder?: boolean;
};
export const Avatar: React.FunctionComponent<AvatarProps> = ({ isBorder = false, className, children, ...props }) => {
    return (
        <MuiAvatar
            className={classNames(
                `min-w-[50px] min-h-[50px] cursor-pointer hover:scale-105 drop-shadow-xl ${isBorder ? 'border-4 border-solid border-shade-blue' : ''}`,
                className
            )}
            {...props}
        >
            {children}
        </MuiAvatar>
    );
};
