import React from 'react';
import {
  Card as ShadcnCard,
  CardHeader,
  CardTitle,
  CardContent,
} from './ui/card';

export default function Card({ title, children, className = '', ...props }) {
  return (
    <ShadcnCard className={className} {...props}>
      {title && (
        <CardHeader>
          <CardTitle>{title}</CardTitle>
        </CardHeader>
      )}
      <CardContent className={title ? 'pt-0' : 'pt-6'}>
        {children}
      </CardContent>
    </ShadcnCard>
  );
}
