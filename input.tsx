
import * as React from 'react';
export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(function Input(props, ref){
  return <input ref={ref} {...props} className={`rounded-xl border px-3 py-2 bg-white/90 outline-none focus:ring-2 focus:ring-moss/40 ${props.className||''}`} />;
});
