import { Add } from '@mui/icons-material';
import { Avatar } from '@src/components/Mentaloids/base/Avatar';
import { Character } from '@src/types/types';
import { isFunction } from 'lodash';
import { IoIosCopy, IoMdTrash } from 'react-icons/io';

type Props = {
    characters: Character[];
    onDelete?: (id: string) => void;
    onSelect?: (id: string) => void;
    onCopy?: (id: string) => void;
    selectedChar?: Character;
    onOpenModal?: () => void;
    title: string;
    isSuperAdmin?: boolean;
    isCreate: boolean;
};

function RenderCharacter({
    characters,
    onDelete,
    onSelect,
    selectedChar,
    onOpenModal,
    title,
    onCopy,
    isSuperAdmin = false,
    isCreate = false,
}: Props) {
    return (
        <div className="w-full text-black grid grid-cols-12">
            <div className="flex my-auto pr-2 col-span-2 justify-between">
                <span className="my-auto">{title}</span>
                <div className="w-[1px] h-[60px] bg-black " />
            </div>

            <div className="flex gap-3 col-span-8 overflow-x-auto">
                {characters?.map((c, index) => {
                    return (
                        <div className="relative my-2 group" key={index}>
                            {(isSuperAdmin || c?.userId) && (
                                <button
                                    onClick={() => onDelete(c?.id)}
                                    className="absolute top-[-7px] right-[-2px] z-50 p-0 bg-transparent border-none cursor-pointer hidden group-hover:block"
                                >
                                    <IoMdTrash
                                        className="text-[#f5212d] p-[2px] rounded-full  bg-white  hover:bg-gray-300 transition-colors duration-200"
                                        size={21}
                                    />
                                </button>
                            )}
                            {!c?.userId && (
                                <button
                                    onClick={() => {
                                        if (isFunction(onCopy)) onCopy(c?.id);
                                    }}
                                    className="absolute  top-[-8px] left-[-2px]  z-50 p-0 bg-transparent border-none cursor-pointer hidden group-hover:block"
                                >
                                    <IoIosCopy
                                        className="text-[#1777ff] p-[2px]  rounded-full bg-white  hover:bg-gray-300  transition-colors duration-200"
                                        size={20}
                                    />
                                </button>
                            )}
                            <Avatar
                                src={c?.avatar}
                                alt={c?.name}
                                isBorder={c?.id === selectedChar?.id}
                                onClick={() => onSelect(c?.id)}
                            />
                        </div>
                    );
                })}
            </div>
            <div className={'col-span-2 my-auto'}>
                {isCreate && (
                    <Avatar className="m-auto">
                        <Add sx={{ fontSize: '40px' }} className="text-shade-blue" onClick={onOpenModal} />
                    </Avatar>
                )}
            </div>
        </div>
    );
}

export default RenderCharacter;
