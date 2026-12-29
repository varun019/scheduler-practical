import { Button } from './ui/Button';

export function PageLoading() {
  return (
    <div role="status" className="grid min-h-dvh place-items-center">
      <span
        aria-hidden="true"
        className="size-8 animate-spin rounded-full border-[3px] border-pine border-r-transparent motion-reduce:animate-none"
      />
      <span className="sr-only">Loading</span>
    </div>
  );
}

export function PageError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <main className="mx-auto grid min-h-dvh max-w-xl content-center gap-4 px-7">
      <h1 className="text-3xl font-extrabold tracking-[-0.03em]">This page didn't load</h1>
      <p className="text-lg text-muted">{message}</p>
      <Button onClick={onRetry} className="justify-self-start">
        Try again
      </Button>
    </main>
  );
}
