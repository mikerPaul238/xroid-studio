import { cloneDeep } from 'lodash';

const MAX = 99999;

export const changeMaxTextDelayHandler = (e, type, initialValue, setField, block, updateBlocks, regex) => {
    if (!e.target.value) return setField(initialValue);
    const value = e.target.value;
    if (!regex.test(value)) return;
    if (Number(value) > MAX) return;
    setField(value);
    const _block = cloneDeep(block);
    switch (type) {
        case 'maxText':
            _block.data.maxText = Number(value);
            break;
        case 'delayTime':
            _block.delayTime = Number(value);
            break;
        default:
            break;
    }
    updateBlocks(_block);
};
