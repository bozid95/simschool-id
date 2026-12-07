import { cn } from 'cn';

export function BrandFooter({ className }: { className?: string }) {
  return (
    <footer className={cn('py-4 text-center text-xs text-muted-foreground', className)}>
      © {new Date().getFullYear()} · Ditenagai oleh{' '}
      <a
        href="https://simschool.web.id/"
        target="_blank"
        rel="noopener"
        className="font-semibold text-foreground/80 underline-offset-4 hover:text-primary hover:underline"
      >
        simschool.web.id
      </a>
    </footer>
  );
}
