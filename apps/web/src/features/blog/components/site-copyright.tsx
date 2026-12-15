import { copyright } from '../site-shell-utils';
import type { ShellContext } from '../site/shell-types';

export function SiteCopyright({ ctx }: { ctx: ShellContext }) {
  return (
    <>
      {copyright(ctx)}{' '}
      <span className="whitespace-nowrap">
        Ditenagai oleh{' '}
        <a
          href="https://simschool.web.id/"
          target="_blank"
          rel="noopener"
          className="font-semibold underline-offset-4 hover:underline"
        >
          simschool.web.id
        </a>
      </span>
    </>
  );
}
