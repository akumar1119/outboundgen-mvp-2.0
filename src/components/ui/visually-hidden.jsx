// src/components/ui/visually-hidden.jsx
import * as React from 'react';
import { cn } from '../../lib/utils';

const VisuallyHidden = React.forwardRef(({ className, ...props }, ref) => {
  return (
    <span
      ref={ref}
      className={cn(
        'absolute w-px h-px p-0 -m-px overflow-hidden whitespace-nowrap border-0',
        className
      )}
      style={{
        clip: 'rect(0, 0, 0, 0)',
        clipPath: 'inset(50%)',
        height: '1px',
        width: '1px',
        margin: '-1px',
        padding: '0',
        border: '0',
        overflow: 'hidden',
        whiteSpace: 'nowrap',
        position: 'absolute',
      }}
      {...props}
    />
  );
});

VisuallyHidden.displayName = 'VisuallyHidden';

export { VisuallyHidden };