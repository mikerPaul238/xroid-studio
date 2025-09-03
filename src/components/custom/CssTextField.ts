import { styled } from '@mui/material/styles';
import TextField from '@mui/material/TextField';

export const CssTextField = styled(TextField)({
    '& label.Mui-focused': {
        color: '#A0AAB4',
    },
    '& .MuiInput-underline:after': {
        borderBottomColor: '#B2BAC2',
    },
    '& .MuiOutlinedInput-root': {
        '& fieldset': {
            borderColor: '#A0AAB4',
        },
        '&:hover fieldset': {
            borderColor: '#000000',
        },
        '&.Mui-focused fieldset': {
            borderColor: '#000000',
            borderWidth: 1,
        },
    },
});
