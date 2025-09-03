import React, { useState } from 'react';
import { FcInvite } from 'react-icons/fc';
import InviteCreatorModal from '../Modal/InviteCreateModal';
import { Tooltip } from 'antd';

interface Props {}

const TITLE = 'クリエイターを招待';

const InviteCreator = ({}: Props) => {
    const [isOpen, setIsOpen] = useState<boolean>(false);
    return (
        <>
            <Tooltip
                placement="bottom"
                title={TITLE}
                overlayInnerStyle={{ zIndex: 9999 }}
                overlayStyle={{ zIndex: 9999 }}
            >
                <FcInvite size={22} className="cursor-pointer" onClick={() => setIsOpen(true)} />
            </Tooltip>
            {isOpen && <InviteCreatorModal open={isOpen} onClose={() => setIsOpen(!isOpen)} title={TITLE} />}
        </>
    );
};

export default InviteCreator;
