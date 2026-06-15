import React from 'react';
import { Button as ShadcnButton } from './ui/button';

export default function Button({ children, variant = 'primary', className, ...props }) {
  const variantMap = {
    primary: 'default',
    secondary: 'secondary',
    danger: 'destructive',
    outline: 'outline',
    ghost: 'ghost',
    link: 'link'
  };

  const shadcnVariant = variantMap[variant] || 'default';

  return (
    <ShadcnButton
      variant={shadcnVariant}
      className={className}
      {...props}
    >
      {children}
    </ShadcnButton>
  );
}
