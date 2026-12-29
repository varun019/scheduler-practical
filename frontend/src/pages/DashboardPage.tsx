import { useMutation } from '@tanstack/react-query';
import { useRef, useState } from 'react';
import { logout, type User } from '../api/auth';
import type { Availability } from '../api/scheduling';
import { Logo } from '../components/Logo';
import { toast } from '../components/Toast';
import { Button } from '../components/ui/Button';
import { useSetSession } from '../features/auth/session';
import { AvailabilityForm } from '../features/availability/AvailabilityForm';
import { BookingLinkCard } from '../features/availability/BookingLinkCard';
import { SavedList } from '../features/availability/SavedList';

export function DashboardPage({ user }: { user: User }) {
  const setSession = useSetSession();
  const logoutDialog = useRef<HTMLDialogElement>(null);
  const initials = user.name.trim().split(/\s+/).slice(0, 2).map((part) => Array.from(part)[0]).join('').toUpperCase();
  const signOut = useMutation({
    mutationFn: logout,
    onSuccess: () => {
      setSession(null);
      toast('You have logged out.');
    },
  });

  // Only show ranges saved since the last page load.
  const [saved, setSaved] = useState<Availability[]>([]);

  return (
    <>
      <title>Availability | Openslot</title>
      <header className="border-b border-line bg-white">
        <div className="mx-auto flex max-w-[1160px] items-center justify-between gap-4 px-5 py-3.5">
          <Logo />
          <div className="flex min-w-0 items-center gap-4">
            <div className="flex min-w-0 items-center gap-2" title={user.name}>
              <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-full bg-mint text-sm font-bold text-pine-deep">
                {initials}
              </span>
              <span className="max-sm:sr-only truncate font-semibold">{user.name}</span>
            </div>
            <button
              type="button"
              aria-haspopup="dialog"
              onClick={() => logoutDialog.current?.showModal()}
              disabled={signOut.isPending}
              className="min-h-11 flex-none font-semibold text-pine underline underline-offset-3"
            >
              {signOut.isError ? 'Try logging out again' : 'Log out'}
            </button>
          </div>
        </div>
      </header>

      <dialog
        ref={logoutDialog}
        aria-labelledby="logout-title"
        aria-describedby="logout-description"
        className="m-auto w-[min(400px,92vw)] rounded-2xl bg-white p-6 text-ink shadow-xl backdrop:bg-black/40"
      >
        <h2 id="logout-title" className="text-2xl font-bold">Log out of Openslot?</h2>
        <p id="logout-description" className="mt-2 text-muted">
          Your saved availability and booking links will stay active.
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <Button variant="outline" onClick={() => logoutDialog.current?.close()}>Cancel</Button>
          <Button onClick={() => {
            logoutDialog.current?.close();
            signOut.mutate();
          }}>Log out</Button>
        </div>
      </dialog>

      <main className="mx-auto max-w-[1160px] px-5 pt-8 pb-10">
        <h1 className="text-4xl leading-[1.15] font-extrabold tracking-[-0.03em]">When can people book you?</h1>
        <p className="mt-2 mb-6 text-muted">
          Each booking is 30 minutes.
        </p>
        <div className="grid items-start gap-6 md:grid-cols-[minmax(0,330px)_minmax(0,1fr)]">
          <AvailabilityForm
            timezone={user.timezone}
            savedDates={new Set(saved.map((s) => s.date))}
            onSaved={(item) => setSaved((items) => [...items, item])}
          />
          <div className="flex min-w-0 flex-col gap-6">
            <BookingLinkCard />
            <SavedList items={saved} />
          </div>
        </div>
      </main>
    </>
  );
}
