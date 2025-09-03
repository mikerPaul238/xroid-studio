import React from 'react';
import { FacebookOutlined, LinkedinOutlined, TwitterOutlined, YoutubeOutlined } from '@ant-design/icons';
import { Tag } from 'antd';

interface Props {
    type: 'youtebe' | 'link' | 'slide' | 'sheet';
}

const XTag = ({ type }: Props) => {
    const content = (type: string) => {
        switch (type) {
            case 'youtube':
                return (
                    <Tag icon={<YoutubeOutlined />} color="#cd201f">
                        Youtube
                    </Tag>
                );
            case 'link':
                return (
                    <Tag icon={<LinkedinOutlined />} color="#cd201f">
                        Youtube
                    </Tag>
                );
            case 'slide':
                return (
                    <Tag icon={<TwitterOutlined />} color="#cd201f">
                        Youtube
                    </Tag>
                );
            case 'sheet':
                return (
                    <Tag icon={<FacebookOutlined />} color="#cd201f">
                        Youtube
                    </Tag>
                );
            case 'vimeo':
                return (
                    <Tag icon={<YoutubeOutlined />} color="#cd201f">
                        Youtube
                    </Tag>
                );
            default:
        }
    };
    return content(type);
};

export default XTag;
