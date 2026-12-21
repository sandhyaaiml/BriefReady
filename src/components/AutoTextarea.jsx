import { useLayoutEffect, useRef } from 'react';

export default function AutoTextarea({ value, onChange, className = '', ...rest }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight + 2}px`;
  }, [value]);
  return <textarea ref={ref} className={className} value={value} onChange={onChange} rows={2} {...rest} />;
}
