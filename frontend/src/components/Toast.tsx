import { useEffect, useState } from 'react';

const notifications = new EventTarget();

export function toast(message: string) {
  notifications.dispatchEvent(new CustomEvent('notify', { detail: message }));
}

export function Toast() {
  const [message, setMessage] = useState('');
  useEffect(() => {
    let timer: number;
    function show(event: Event) {
      setMessage((event as CustomEvent<string>).detail);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setMessage(''), 3500);
    }
    notifications.addEventListener('notify', show);
    return () => {
      window.clearTimeout(timer);
      notifications.removeEventListener('notify', show);
    };
  }, []);

  return (
    <div role="status" className="pointer-events-none fixed inset-x-4 bottom-5 z-50 flex justify-center">
      {message && (
        <div className="pointer-events-auto flex items-center gap-3 rounded-xl bg-pine-deep py-2 pr-2 pl-5 font-semibold text-white shadow-lg">
          <span aria-hidden="true" className="text-marigold">✓</span>
          {message}
          <button type="button" aria-label="Dismiss notification" className="size-10 rounded-lg text-xl" onClick={() => setMessage('')}>×</button>
        </div>
      )}
    </div>
  );
}
