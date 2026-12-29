import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { generateLink } from '../../api/scheduling';
import { toast } from '../../components/Toast';
import { Button } from '../../components/ui/Button';

export function BookingLinkCard() {
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const link = useMutation({ mutationFn: generateLink });
  // `data` is cleared while a new request runs, so keep the last link on screen.
  const [slug, setSlug] = useState<string | null>(null);
  const url = slug && `${window.location.origin}/book/${slug}`;

  function generate() {
    setCopyState('idle');
    link.mutate(undefined, { onSuccess: (created) => setSlug(created.slug) });
  }

  async function copy() {
    if (!url) return;
    try {
      await navigator.clipboard.writeText(url);
      setCopyState('copied');
      toast('Booking link copied.');
    } catch {
      setCopyState('failed');
    }
  }

  return (
    <section className="rounded-2xl bg-pine p-6 text-white">
      <h2 className="text-[22px] font-bold tracking-[-0.01em]">Your booking link</h2>
      <p className="mt-1 mb-4 text-mint">Anyone with the link can book your open times. They don't need an account.</p>

      {url ? (
        <>
          <div className="flex flex-wrap gap-2.5">
            <a
              href={url}
              target="_blank"
              rel="noreferrer"
              className="min-w-0 flex-[1_1_260px] rounded-[10px] bg-pine-deep px-4 py-3 font-semibold break-all underline underline-offset-3"
            >
              {url}
            </a>
            <Button variant="accent" onClick={copy} className="min-w-[116px]">
              {copyState === 'copied' ? 'Copied' : 'Copy link'}
            </Button>
          </div>
          <button
            type="button"
            onClick={generate}
            disabled={link.isPending}
            className="mt-2 min-h-11 font-semibold underline underline-offset-3 disabled:opacity-65"
          >
            Generate another link
          </button>
        </>
      ) : (
        <Button variant="accent" onClick={generate} loading={link.isPending}>
          Generate link
        </Button>
      )}

      <p role="status" className="font-medium text-marigold">
        {copyState === 'failed' && "Couldn't copy. Select the link and copy it yourself."}
        {link.isError && link.error.message}
      </p>
    </section>
  );
}
