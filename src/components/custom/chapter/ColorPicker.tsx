import IconButton from '@mui/material/IconButton';
import React, { useEffect, useRef, useState } from 'react';
import { SketchPicker } from 'react-color';
import FormatColorFillIcon from '@mui/icons-material/FormatColorFill';
import FormatColorTextIcon from '@mui/icons-material/FormatColorText';
import { atom, useAtom } from 'jotai';
export const ColorPickerAtom = atom(false);
const ColorPicker = ({ color, setColor, disabled = false, className = null, icon = 'background' }) => {
    const colorPickerRef = useRef(null);
    const handleChange = (selectedColor) => {
        setColor(selectedColor.hex);
    };
    const [showColorPicker, setShowColorPicker] = useState(false);
    const [, setAtomColorPicker] = useAtom(ColorPickerAtom);

    const toggleColorPicker = () => {
        setShowColorPicker(true);
        setAtomColorPicker(true);
    };
    const handleClose = () => {
        setShowColorPicker(false);
        setAtomColorPicker(false);
    };

    //turn off modal when click outside pickerColor
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (colorPickerRef.current && !colorPickerRef.current.contains(event.target)) {
                handleClose();
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);
    return (
        <div className={`${disabled ? 'cursor-not-allowed' : 'cursor-pointer'}`} ref={colorPickerRef}>
            <IconButton aria-label="play voice" edge="end" onClick={toggleColorPicker} disabled={disabled}>
                {icon === 'background' ? (
                    <FormatColorFillIcon fontSize={'medium'} />
                ) : (
                    <FormatColorTextIcon fontSize={'medium'} />
                )}
            </IconButton>
            {showColorPicker && (
                <div className={className}>
                    <SketchPicker color={color} onChange={handleChange} />
                </div>
            )}
        </div>
    );
};

export default ColorPicker;
