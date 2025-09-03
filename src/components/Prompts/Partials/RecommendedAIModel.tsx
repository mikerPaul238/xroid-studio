import React, { useEffect, useState } from 'react';
import BoltIcon from '@mui/icons-material/Bolt';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import { Model } from '@src/types/types';
import { QaDocTemplate } from '@src/types/qaDocTemplate';
import { useGetAllModels } from '@src/hooks/useGetAllModels';
import classNames from 'classnames';
import { ModelAI, TAction } from '@src/types/prompt';

interface Props {
    className?: string;
    value?: ModelAI;
    onChange?: (value: ModelAI) => void;
    error?: string;
    action?: TAction;
}
const valueInit = { model: '', version: '' };

const RecommendedAIModel = ({ className, value = valueInit, onChange, error = '', action = 'editor' }: Props) => {
    const { modelList } = useGetAllModels();

    const [newModalList, setNewModelList] = useState<Model[]>(null);
    const [qaData, setQaData] = useState<QaDocTemplate>(null);
    const selectedIconColor = (model: Model) => {
        return model?.id === qaData?.modelId;
    };

    useEffect(() => {
        if (!modelList || !value?.model) {
            setQaData(null);
            return;
        }

        const filteredModelList = modelList.filter((model) => model.name !== 'GPT-4');
        const modelAI = filteredModelList.find((item) => item?.id === value?.model);

        if (modelAI) {
            const { id, name, context } = modelAI;
            setQaData({ ...qaData, modelId: id, model: `${name} (${context})` });
        } else {
            setQaData(null);
        }
    }, [value, modelList]);

    useEffect(() => {
        if (modelList) {
            const filteredModelList = modelList.filter((model) => model.name !== 'GPT-4');
            setNewModelList(filteredModelList);
        }
    }, [modelList]);

    const handleSelectVersion = (e, model: Model) => {
        if (action === 'template') return;
        e.preventDefault();
        e.stopPropagation();
        if (model?.id !== value?.model) {
            onChange({
                model: model?.id,
                version: model?.name,
            });
            setQaData({ ...qaData, modelId: model?.id, model: model?.name + ' ' + '(' + model?.context + ')' });
        } else {
            onChange(valueInit);
            setQaData(null);
        }
    };
    return (
        <div className={classNames('', className)}>
            <div className="w-full text-[16px] font-bold flex justify-center text-gray-700">推奨AI モデル</div>
            <div className={'flex col-span-8'}>
                {newModalList?.map((model, index: number) => {
                    return (
                        <div key={index} className={'flex flex-col w-full'}>
                            <div
                                className={`items-center w-full flex flex-col bg-[#E1EAEF] font-bold py-1 text-[14px]
                      ${qaData?.modelId === model.id ? 'text-[#4AA181]' : ''} ${index === 0 ? 'rounded-l-md' : ''} ${
                          index === 4 ? 'rounded-r-md' : ''
                      }`}
                            >
                                <div
                                    className={`flex justify-center py-[6px] min-h-12 pr-1 rounded-md items-center cursor-pointer ${
                                        selectedIconColor(model) ? 'bg-white' : ''
                                    } `}
                                    onClick={(e) => handleSelectVersion(e, model)}
                                >
                                    {model.name === 'GPT-3.5' ? (
                                        <BoltIcon
                                            className={'mr-1'}
                                            color={`${selectedIconColor(model) ? 'primary' : 'disabled'}`}
                                        />
                                    ) : (
                                        <AutoAwesomeIcon
                                            className={'mx-2'}
                                            color={`${selectedIconColor(model) ? 'primary' : 'disabled'}`}
                                        />
                                    )}
                                    <span
                                        className={`${selectedIconColor(model) ? 'text-blue-500' : 'text-[#000] mr-1'}`}
                                    >
                                        {model.id === 'model_mlttUVBcxrZh4m3Z6E3a' ? 'GPT4' : model.name}
                                    </span>
                                </div>
                            </div>

                            <span
                                className={`m-auto pl-4 pt-3 uppercase ${
                                    selectedIconColor(model) ? 'text-blue-500' : 'text-[#000]'
                                } font-bold`}
                            >
                                {model.context}
                            </span>
                        </div>
                    );
                })}
            </div>
            {error.length > 0 && <div className="mt-1 text-[#d32f2f] text-[14px]">{error}</div>}
        </div>
    );
};

export default RecommendedAIModel;
