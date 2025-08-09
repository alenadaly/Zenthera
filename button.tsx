
import * as React from 'react';
type Props = React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'default'|'secondary'|'outline'|'ghost'|'destructive'; size?: 'sm'|'md'|'lg'; className?: string };
export const Button = React.forwardRef<HTMLButtonElement, Props>(function Button({variant='default', size='md', className='', ...props}, ref){
  const base = 'rounded-2xl px-4 py-2 transition shadow-sm';
  const variants: Record<string,string> = {
    default: 'bg-bark text-cream hover:opacity-90',
    secondary: 'bg-sage text-bark hover:bg-sage/90',
    outline: 'border border-bark/20 text-bark bg-white hover:bg-sand/40',
    ghost: 'text-bark hover:bg-cream/80',
    destructive: 'bg-red-600 text-white hover:bg-red-700',
  };
  const sizes: Record<string,string> = { sm: 'text-sm py-1 px-3', md:'', lg:'text-lg py-3 px-6' };
  return <button ref={ref} className={[base, variants[variant], sizes[size], className].join(' ')} {...props} />;
});
export default Button;
