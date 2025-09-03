import { Button } from '@mui/material';
import { Prompt } from '@src/types/prompt';
import { PromptCategory } from '@src/types/promptCategory';
import classNames from 'classnames';

interface Props {
    className?: string;
    items: Prompt[] | [];
    onChange: (value: Prompt) => void;
    promptCurrent: Prompt | null;
    categoryCurrent: PromptCategory | null;
    onRefresh: () => Promise<void>;
    onOpenPromptEditor?: (value: boolean) => void;
    onChangeDisableBtn?: (value: boolean) => void;
    isDisableBtn?: boolean;
    isSuperAdmin?: boolean;
    editor?: boolean;
}

const PromptList = ({
    className,
    items,
    onChange,
    promptCurrent,
    categoryCurrent,
    onOpenPromptEditor,
    isDisableBtn = false,
    onChangeDisableBtn,
    isSuperAdmin = false,
    editor = false,
}: Props) => {
    return (
        <div className={classNames('', className)}>
            {editor ? (
                <Button
                    className="w-full h-[40px]"
                    onClick={() => {
                        onOpenPromptEditor(true);
                        onChangeDisableBtn(true);
                    }}
                    variant="outlined"
                    disabled={isDisableBtn}
                >
                    + プロンプト
                </Button>
            ) : (
                <Button className="w-full h-[40px]" variant="outlined">
                    プロンプト
                </Button>
            )}
            <div className="mt-[12px] pl-1 max-h-[600px] overflow-y-scroll scrollbar-thin scrollbar-thumb-blue-500">
                {items?.map((prompt, index) => (
                    <div
                        key={index}
                        className={classNames(
                            'flex items-center cursor-pointer mt-[0px] mb-[5px] h-[43px]',
                            promptCurrent?.id == prompt?.id ? 'bg-[#eaf1e2]' : 'hover:bg-[#eaf1e2]'
                        )}
                        onClick={() => onChange(prompt)}
                    >
                        <div
                            className={classNames(
                                'w-2 h-2 rounded-full bg-green-500 mr-1',
                                prompt?.isShare && isSuperAdmin ? '' : 'opacity-0'
                            )}
                        ></div>
                        <p className="my-[5px] text-[16px] text-gray-800">{prompt?.name}</p>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default PromptList;
