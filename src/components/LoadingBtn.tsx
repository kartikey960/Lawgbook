import React from 'react';
import './LoadingBtn.css';

interface LoadingBtnProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  loading?: boolean;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
}

const Spinner: React.FC<{ light?: boolean }> = ({ light }) => (
  <span className={`lbtn-spinner${light ? ' lbtn-spinner-light' : ''}`} />
);

const LoadingBtn: React.FC<LoadingBtnProps> = ({
  loading = false,
  variant = 'primary',
  size = 'md',
  children,
  disabled,
  className = '',
  ...rest
}) => (
  <button
    {...rest}
    disabled={loading || disabled}
    className={`lbtn lbtn-${variant} lbtn-${size}${loading ? ' lbtn-loading' : ''} ${className}`.trim()}
  >
    {loading ? (
      <span className="lbtn-inner">
        <Spinner light={variant === 'primary' || variant === 'danger'} />
        <span className="lbtn-loading-text">
          {typeof children === 'string' ? children : 'Loading...'}
        </span>
      </span>
    ) : (
      <span className="lbtn-inner">{children}</span>
    )}
  </button>
);

export default LoadingBtn;
