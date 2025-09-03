import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@mui/material';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import Modal from '@mui/material/Modal';
import Select from '@mui/material/Select';
import TextField from '@mui/material/TextField';
import CreateSheetModal from '@src/components/Resources/Modals/CreateSheetModal';
import { regexSheetRange } from '@src/configs/constants';
import useSheets from '@src/hooks/useSheets';
import { CharacterBlock } from '@src/types/types';
import classNames from 'classnames';
import { FC, useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { create } from 'zustand';

interface SheetValues {
    range: string;
    spreadsheetId: string;
}

interface SpreadsheetModalProps {
    isOpen: boolean;
    close: () => void;
    onSelect: (sheetId: string, range: string) => void;
    open: (onSelect: (sheetId: string, range: string) => void) => void;
}

const schema = z.object({
    range: z
        .string()
        .min(1, { message: 'レンジを入力してください' })
        .regex(regexSheetRange, 'レンジ形式ではありません'),
    spreadsheetId: z.string().min(1, { message: 'スプレッドシートを選んでください' }),
});

export const useSpreadsheetModal = create<SpreadsheetModalProps>((set) => ({
    isOpen: false,
    close: () => set({ isOpen: false, onSelect: () => {} }),
    onSelect: () => {},
    open: (onSelect) => set({ isOpen: true, onSelect }),
}));

interface Props {
    actionCharacter: CharacterBlock[];
}

const SpreadsheetModal: FC<Props> = ({ actionCharacter }) => {
    const { isOpen, close, onSelect } = useSpreadsheetModal();
    const { data: sheets, refetch } = useSheets();

    const [isOpenAddSheetModal, setIsOpenAddSheetModal] = useState(false);

    const {
        register,
        formState: { errors },
        reset,
        setValue,
        getValues,
        handleSubmit,
        watch,
    } = useForm<SheetValues>({
        resolver: zodResolver(schema),
        defaultValues: {
            range: 'A:A',
        },
    });

    const { range, spreadsheetId } = watch();

    const onSubmit = (data: SheetValues) => {
        handleCloseModal();
        onSelect(data.spreadsheetId, data.range);
    };

    const handleCloseModal = () => {
        close();
    };

    useEffect(() => {
        if (isOpen) {
            setValue('range', 'A:A');
            setValue('spreadsheetId', '');
        }
    }, [isOpen]);

    return (
        <Modal open={isOpen} onClose={handleCloseModal} className="flex items-center justify-center">
            <form
                onSubmit={handleSubmit(onSubmit)}
                className={classNames('max-h-[80vh] px-5 py-5 rounded-md bg-white w-[400px] flex flex-col')}
            >
                <div className="flex items-center justify-between mb-5">
                    <InputLabel htmlFor="spread-sheet-select" className="font-bold text-black">
                        スプレッドシートを選択
                    </InputLabel>

                    <Button type="button" onClick={() => setIsOpenAddSheetModal(true)} variant="contained" size="small">
                        ＋スプレッドシート
                    </Button>
                </div>
                <Select
                    {...register('spreadsheetId')}
                    className="w-full"
                    id="spread-sheet-select"
                    size="small"
                    error={!!errors.spreadsheetId}
                >
                    {sheets.map((sheet) => (
                        <MenuItem key={sheet.id} value={sheet.spreadsheetId}>
                            {sheet.title}
                        </MenuItem>
                    ))}
                </Select>

                <InputLabel htmlFor="spread-sheet-range" className="mt-5 mb-2 font-bold text-center text-black">
                    セルの指定
                </InputLabel>
                <TextField
                    {...register('range')}
                    error={!!errors.range}
                    helperText={errors.range?.message}
                    className=""
                    placeholder="A:A"
                    id="spread-sheet-range"
                    variant="outlined"
                    size="small"
                />

                <Button
                    disabled={!spreadsheetId || !range || !!errors.range}
                    variant="contained"
                    color="primary"
                    className="mt-5"
                    type="submit"
                >
                    インポート
                </Button>

                <CreateSheetModal
                    isOpen={isOpenAddSheetModal}
                    onClose={() => setIsOpenAddSheetModal(false)}
                    onRefresh={refetch}
                />
            </form>
        </Modal>
    );
};

export default SpreadsheetModal;
