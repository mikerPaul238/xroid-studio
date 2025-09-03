'use client';

interface Props {
    className?: string;
    text: string;
}

const ErrorMessage: React.FC<Props> = ({ text, className = '' }) => {
    return <span className={`x-error ${className}`}>{text}</span>;
};

export default ErrorMessage;
