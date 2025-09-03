import React from 'react';
import TextareaAutosize from 'react-textarea-autosize';
import { UseFormRegisterReturn } from 'react-hook-form';
import classNames from 'classnames';

type Props = {
    isDisabled?: boolean;
    value?: string;
    onChange?: (event: React.ChangeEvent<HTMLTextAreaElement>) => void;
    error?: boolean;
    helperText?: string;
    maxRows?: number;
    minRows?: number;
    placeholder?: string;
    className?: string;
    register?: UseFormRegisterReturn;
    rootClassName?: string;
};

const TextareaAutosizeCustom: React.FC<Props> = ({
    isDisabled,
    error,
    helperText,
    register,
    className,
    maxRows,
    minRows,
    placeholder,
    rootClassName,
    ...props
}) => {
    return (
        <div className={classNames('flex flex-col', rootClassName)}>
            <TextareaAutosize
                disabled={isDisabled}
                {...props}
                {...register}
                maxRows={maxRows}
                minRows={minRows}
                className={classNames('w-full px-4 py-3 rounded-md text-black bg-white', className)}
                placeholder={placeholder}
            />
            {error && helperText && <div className="pl-[16px] mt-[8px] text-[#d32f2f] text-[14px]">{helperText}</div>}
        </div>
    );
};

export default TextareaAutosizeCustom;
