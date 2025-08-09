
import * as React from 'react';
export function Badge({children, variant='secondary', className='', onClick}:{children:React.ReactNode, variant?:'default'|'secondary', className?:string, onClick?:()=>void}){
  const styles = variant==='default' ? 'bg-moss text-cream' : 'bg-sand text-bark border';
  return <span onClick={onClick} className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs cursor-pointer ${styles} ${className}`}>{children}</span>;
}
