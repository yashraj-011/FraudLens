import React from 'react';
import Icon from './Icon';

export default function Button({
  children,
  variant = 'primary',
  icon,
  iconPosition = 'right',
  onClick,
  type = 'button',
  disabled = false,
  className = '',
}) {
  return (
    <button
      className={`btn btn-${variant} ${className}`}
      type={type}
      onClick={onClick}
      disabled={disabled}
    >
      {icon && iconPosition === 'left' && <Icon name={icon} size={17} />}
      {children}
      {icon && iconPosition === 'right' && <Icon name={icon} size={17} />}
    </button>
  );
}

