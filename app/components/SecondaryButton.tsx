import { ReactNode } from 'react';

interface SecondaryButtonProps {
  children: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  title?: string;
  type?: 'button' | 'submit' | 'reset';
}

export default function SecondaryButton({
  children,
  onClick,
  disabled,
  title,
  type = 'button',
}: SecondaryButtonProps) {
  return (
    <button className="btn-secondary" type={type} onClick={onClick} disabled={disabled} title={title}>
      {children}
    </button>
  );
}
