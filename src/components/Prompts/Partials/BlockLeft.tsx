import React from 'react';

interface Props {
    onOpen?: (value: boolean) => void;
    className?: string;
}
const BlockLeft = ({ onOpen, className }: Props) => {
    return (
        <div onClick={() => onOpen(true)} className={className}>
            <div className="col-span-1">
                <button className="w-[180px] h-[40px] bg-slate-100 border-solid border-gray-700 mt-[15px] text-gray-900 cursor-pointer items-center">
                    <img src={'/favicon.ico'} alt={'logo'} className="w-[15px] mr-[5px]" />
                    <span>アンダム</span>
                </button>
            </div>
        </div>
    );
};

export default BlockLeft;
