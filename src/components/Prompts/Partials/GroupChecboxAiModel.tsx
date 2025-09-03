import { Checkbox, FormControlLabel, Grid } from '@mui/material';
import useLLMModels from '@src/hooks/useLLMModels';
import { TAction } from '@src/types/prompt';
import { Model } from '@src/types/types';
import React from 'react';

interface Props {
    data?: Model[];
    onActive?: (value: string) => void;
    action?: TAction;
}

const GroupChecboxAiModel = ({ data, onActive, action }: Props) => {
    const { modelList = {} } = useLLMModels();

    const isModelSelected = (modelId: string) => {
        return data.some((id) => id === modelId);
    };

    return (
        <>
            {Object.entries(modelList).map(([key, value]) => {
                return (
                    <div key={key} className="mt-5">
                        <div>
                            <Grid container spacing={1}>
                                <Grid item xs={12}>
                                    <div className="font-bold text-black text-[18px]">{value.name}</div>
                                </Grid>
                                {value?.models.map((model, index) => (
                                    <Grid item xs={4} key={model?.id}>
                                        <FormControlLabel
                                            disabled={value?.name !== 'OpenAI' || action == 'template'}
                                            control={
                                                <Checkbox
                                                    checked={isModelSelected(model?.id)}
                                                    onChange={() => onActive(model?.id)}
                                                    name={model?.name}
                                                />
                                            }
                                            label={
                                                <span className="text-gray-900 text-[14px] font-medium">
                                                    {model?.name} ({model?.context})
                                                </span>
                                            }
                                        />
                                    </Grid>
                                ))}
                            </Grid>
                        </div>
                    </div>
                );
            })}
        </>
    );
};

export default GroupChecboxAiModel;
