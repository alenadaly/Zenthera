
import * as React from 'react';
export function Progress({value=0, className=''}:{value?:number, className?:string}){
  return <div className={`w-full h-3 bg-sand rounded-full overflow-hidden ${className}`}><div style={{width: `${Math.min(100, Math.max(0, value))}%`}} className="h-full bg-moss"></div></div>;
}
