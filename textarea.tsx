
import * as React from 'react';
export const Textarea = React.forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(function Textarea(props, ref){
  return <textarea ref={ref} {...props} className={`rounded-xl border px-3 py-2 bg-white/90 outline-none focus:ring-2 focus:ring-moss/40 min-h-[100px] ${props.className||''}`} />;
});
