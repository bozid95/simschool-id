import Image from '@tiptap/extension-image';
import { ReactNodeViewRenderer } from '@tiptap/react';

import { ResizableImageView } from './resizable-image-node';

export const ResizableImage = Image.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      width: {
        default: '25%',
        parseHTML: (el) => el.getAttribute('data-width') || el.style.width || '25%',
        renderHTML: (attrs) => {
          const w = String(attrs.width || '25%');
          const align = String(attrs.align || 'center');
          const margin =
            align === 'left' ? '0 auto 0 0' : align === 'right' ? '0 0 0 auto' : '0 auto';
          return {
            'data-width': w,
            'data-align': align,
            style: `width:${w};max-width:100%;display:block;margin:${margin};`,
          };
        },
      },
      align: {
        default: 'center',
        parseHTML: (el) => el.getAttribute('data-align') || 'center',
        renderHTML: () => ({}),
      },
    };
  },

  addNodeView() {
    return ReactNodeViewRenderer(ResizableImageView);
  },
});
