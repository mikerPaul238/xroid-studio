import { TextFieldProps } from '@mui/material/TextField/TextField';
import { saveButtonPropsAtom } from '@src/components/Layout/Header/SaveButton';
import { blockIdAtom } from '@src/store/atom/blockId.atom';
import { textInputRefAtom } from '@src/store/atom/textInputRef.atom';
import { BlockPrompt, BlockWithoutCharPrompt } from '@src/types/block';
import classNames from 'classnames';
import { useSetAtom } from 'jotai';
import React from 'react';
import TextareaAutosize from 'react-textarea-autosize';

type Props = TextFieldProps & {
    inputRef: React.MutableRefObject<HTMLInputElement | null>;
    field: string;
    placeholder: string;
    state: string;
    handleChangeState: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>, field: string) => void;
    block: BlockPrompt | BlockWithoutCharPrompt;
    handleFocus: (p: string) => void;
    bgColor?: string;
    onPressBackSpace: (event: React.KeyboardEvent<HTMLDivElement>) => void;
    highlight?: boolean;
    className?: string;
};

export default function TextInputPromptV2({
    inputRef,
    field,
    state,
    handleChangeState,
    block,
    handleFocus,
    placeholder,
    bgColor,
    onPressBackSpace,
    highlight,
    className,
    ...props
}: Props) {
    const setTextInputRef = useSetAtom(textInputRefAtom);
    const setBlockId = useSetAtom(blockIdAtom);
    const setSaveButtonProps = useSetAtom(saveButtonPropsAtom);

    return (
        <TextareaAutosize
            {...props}
            placeholder={placeholder}
            ref={inputRef}
            style={{ backgroundColor: bgColor }}
            value={state}
            onChange={(e) => handleChangeState(e, field)}
            onFocus={() => {
                handleFocus(field);
                setSaveButtonProps((prev) => ({ ...prev, inputRef: inputRef }));
            }}
            onClick={() => {
                setTextInputRef(inputRef);
                setBlockId(block?.id ?? '');
            }}
            className={classNames('w-full p-3 rounded-md text-black bg-white', className)}
            //@ts-ignore
            onKeyDown={onPressBackSpace}
        />
    );
}
