import { IconType } from 'react-icons';

export interface ISideBar {
    icon: IconType;
    name: string;
    path: string;
    locks: String[];
    permissions: String[];
}

export interface ISideBarRight {
    icon: IconType;
    label: string;
    value: string;
    locks: String[];
    permissions?: String[];
}
