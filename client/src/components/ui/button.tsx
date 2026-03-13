import React from 'react';
import { cn } from '@/lib/utils';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
    size?: 'sm' | 'md' | 'lg';
    isLoading?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
    ({ className, variant = 'primary', size = 'md', isLoading, disabled, children, ...props }, ref) => {
        const variants = {
            primary: 'bg-primary text-secondary hover:bg-orange-400 font-bold',
            secondary: 'bg-white text-secondary hover:bg-gray-100 font-bold',
            outline: 'bg-transparent border-2 border-primary text-primary hover:bg-primary hover:text-secondary',
            ghost: 'bg-transparent text-white hover:bg-white/10',
        };

        const sizes = {
            sm: 'px-4 py-2 text-sm rounded-full',
            md: 'px-8 py-3 text-base rounded-full',
            lg: 'px-10 py-4 text-lg rounded-full',
        };

        return (
            <button
                ref={ref}
                className={cn(
                    'inline-flex items-center justify-center transition-all duration-300 active:scale-95 hover:scale-105 disabled:opacity-50 disabled:pointer-events-none uppercase tracking-wider',
                    variants[variant],
                    sizes[size],
                    className
                )}
                disabled={isLoading || disabled}
                {...props}
            >
                {isLoading ? (
                    <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                ) : null}
                {children}
            </button>
        );
    }
);

Button.displayName = 'Button';

export { Button };
