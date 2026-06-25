import * as React from 'react';
import { cn } from '@/utils/utils';

type TypographyVariant =
  | 'display'
  | 'headline-lg'
  | 'headline-md'
  | 'body-lg'
  | 'body-md'
  | 'body-sm'
  | 'label-md'
  | 'label-sm';

const variantStyles: Record<TypographyVariant, string> = {
  display: 'font-geist text-5xl font-bold leading-tight tracking-tight',
  'headline-lg': 'font-geist text-3xl font-semibold leading-10 tracking-tight',
  'headline-md': 'font-geist text-2xl font-semibold leading-8',
  'body-lg': 'font-inter text-lg leading-7',
  'body-md': 'font-inter text-base leading-6',
  'body-sm': 'font-inter text-sm leading-5',
  'label-md': 'font-geist text-sm font-medium leading-5 tracking-wide',
  'label-sm': 'font-geist text-xs font-medium leading-4 tracking-wide',
};

interface TypographyProps extends React.HTMLAttributes<HTMLElement> {
  variant?: TypographyVariant;
  as?: React.ElementType;
}

export function Typography({
  variant = 'body-md',
  as,
  className,
  children,
  ...props
}: TypographyProps) {
  const defaultTag: Record<TypographyVariant, React.ElementType> = {
    display: 'h1',
    'headline-lg': 'h2',
    'headline-md': 'h3',
    'body-lg': 'p',
    'body-md': 'p',
    'body-sm': 'p',
    'label-md': 'span',
    'label-sm': 'span',
  };
  const Tag = as ?? defaultTag[variant];
  return (
    <Tag className={cn(variantStyles[variant], className)} {...props}>
      {children}
    </Tag>
  );
}
