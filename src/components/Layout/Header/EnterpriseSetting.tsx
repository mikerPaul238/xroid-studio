import React, { useState } from 'react';
import { IoSettingsSharp } from 'react-icons/io5';
import { Tooltip } from 'antd';
import KudenSettingModal from '../Modal/KudenSettingModal';

const TITLE = 'エンタープライズ設定';
interface Props {}

function EnterpriseSetting({}: Props) {
    const [openSetting, setOpenSetting] = useState<boolean>(false);

    return (
        <>
            <Tooltip
                placement="bottom"
                title={TITLE}
                overlayInnerStyle={{ zIndex: 9999 }}
                overlayStyle={{ zIndex: 9999 }}
            >
                <IoSettingsSharp
                    size={22}
                    className="cursor-pointer"
                    color="#757575"
                    onClick={() => {
                        setOpenSetting(true);
                    }}
                />
            </Tooltip>
            {openSetting && (
                <KudenSettingModal title={TITLE} open={openSetting} onClose={() => setOpenSetting(!openSetting)} />
            )}
        </>
    );
}

export default EnterpriseSetting;
