import React from 'react';

interface Props {
    name: string;
    required?: boolean;
}

const FieldTitle = ({ name, required = false }: Props) => {
    return (
        <div className="text-[#1F4199] text-md laptop:text-xs font-bold mb-1">
            <span className="mr-3 mb-1">{name}</span>
            {required && <span className="label-required translate-y-[-2px]">必須</span>}
        </div>
    );
};

export default FieldTitle;
