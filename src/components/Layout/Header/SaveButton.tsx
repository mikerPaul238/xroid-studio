import React, { MutableRefObject, useMemo } from 'react';
import dayjs from 'dayjs';
import useLastSavedDate from '@src/hooks/useLastSavedDate';
import { useChapterAtom } from '@src/hooks/useChapterById';
import { atom, useAtomValue } from 'jotai';
import isFunction from 'lodash/isFunction';
import { Chapter } from '@src/types/types';
import { isNull, throttle } from 'lodash';
import LoadingButton from '@mui/lab/LoadingButton';
import { Block } from '@src/types/block';
import { useMouseTrap } from '@src/hooks/useMouseTrap';
import { useRouter } from 'next/router';
import checkErrorBlock from '@src/utils/blocks/checkErrorBlock';
import { useAppSelector } from '@src/redux/store';

export type SaveButtonProps = {
    onSave: () => void;
    isDirty: boolean;
    loading?: boolean;
    title?: string;
    showConditionFn?: () => boolean;
    inputRef?: MutableRefObject<HTMLElement> | null;
    blocks?: Block[];
    chapter?: Chapter;
};

export const saveButtonPropsAtom = atom({} as SaveButtonProps);

const SaveButton = () => {
    const {
        title = '保存する',
        loading,
        isDirty,
        onSave,
        showConditionFn,
        inputRef,
        blocks,
        chapter,
    } = useAtomValue<SaveButtonProps>(saveButtonPropsAtom);

    const studio = useAppSelector((state) => state.studioReducer.studio);
    const router = useRouter();

    const saveFn = useMemo(() => {
        // if !pathname contains [createChapter] then return empty function
        if (!router?.pathname || !router.pathname.includes('[createChapter]') || loading || !isDirty) {
            return Function;
        }
        return throttle(onSave ?? Function, 1000);
    }, [onSave, router?.pathname, loading, isDirty]);

    // command + s, ctrl + s for save
    useMouseTrap(['command+s', 'ctrl+s'], () => saveFn());

    if (isFunction(showConditionFn) && !showConditionFn()) {
        return null;
    }
    return (
        <>
            {!!studio && (
                <div className="block">
                    <div className="flex items-center gap-2">
                        <LoadingButton
                            size="small"
                            disabled={!isDirty || isNull(blocks) || isNull(chapter) || checkErrorBlock(blocks)}
                            loading={loading}
                            onMouseOver={() => inputRef?.current?.blur()}
                            onClick={onSave}
                            variant={'contained'}
                            sx={{ minWidth: 150 }}
                        >
                            {title}
                        </LoadingButton>
                    </div>
                    <LastSavedTextComp loading={loading} />
                </div>
            )}
        </>
    );
};

export default SaveButton;

const LastSavedTextComp = ({ loading = false }: { loading?: boolean }) => {
    const [chapter] = useChapterAtom();
    const [lastSaved] = useLastSavedDate();
    let text: string, timeString: string;
    if (!loading) {
        text = dayjs(lastSaved[chapter?.id]).format();
        timeString = text.split('T')[1].split('+')[0];
    } else {
        timeString = 'saving...';
    }
    return (
        <div className="text-xs text-gray-400 mt-1">
            <span className="mr-1">最終保存: {dayjs(lastSaved[chapter?.id]).format('YYYY/MM/DD')}</span>
            <span className="text-black">{timeString}</span>
        </div>
    );
};
