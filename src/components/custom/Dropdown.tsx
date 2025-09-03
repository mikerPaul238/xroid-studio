import React from 'react';
import FormControl from '@mui/material/FormControl';
import Select, { SelectChangeEvent } from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import Box from '@mui/material/Box';
import InputLabel from '@mui/material/InputLabel';
import IconButton from '@mui/material/IconButton';
import ClearIcon from '@mui/icons-material/Clear';

type Props = {
    dataSelect: { value: string; label: string }[];
    value: any;
    maxWidth?: number;
    minWidth?: number;
    className?: string;
    isInPutLabel?: boolean;
    label?: string;
    variant?: 'standard' | 'outlined' | 'filled';
    onChange?: (event: SelectChangeEvent) => void;
    clear?: boolean;
    disabled?: boolean;
    renderValue?: string | number;
};

function Dropdown({
    onChange,
    dataSelect,
    maxWidth,
    minWidth,
    value,
    className,
    isInPutLabel,
    label,
    variant,
    disabled = false,
    clear = true,
}: Props) {
    const handleClear = () => {
        if (onChange) {
            onChange({ target: { value: '' } } as SelectChangeEvent);
        }
    };

    return (
        <Box
            sx={{
                maxWidth: maxWidth,
                minWidth: minWidth,
                position: 'relative',
                '&:hover .clear-button': {
                    display: 'flex',
                },
            }}
            className={className}
        >
            <FormControl size="small" fullWidth variant={variant} disabled={disabled}>
                {isInPutLabel && <InputLabel id="demo-simple-select-label">{label}</InputLabel>}
                <Select
                    value={value ?? ''}
                    displayEmpty
                    label={label}
                    onChange={onChange}
                    MenuProps={{
                        PaperProps: {
                            style: {
                                maxHeight: 300,
                                overflowY: 'auto',
                            },
                        },
                    }}
                >
                    {dataSelect?.map((item: any, index: number) => (
                        <MenuItem key={index} value={item?.value}>
                            {item?.label}
                        </MenuItem>
                    ))}
                </Select>
                {clear && value && (
                    <IconButton
                        size="small"
                        onClick={handleClear}
                        className="clear-button"
                        sx={{
                            position: 'absolute',
                            right: 32,
                            top: '50%',
                            transform: 'translateY(-50%)',
                            display: 'none',
                            width: 20,
                            height: 20,
                            padding: 0,
                        }}
                    >
                        <ClearIcon fontSize="small" />
                    </IconButton>
                )}
            </FormControl>
        </Box>
    );
}

export default Dropdown;
