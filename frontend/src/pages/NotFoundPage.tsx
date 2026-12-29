import { Link } from 'react-router';

const copy = {
  link: {
    title: "This booking link doesn't exist",
    body: 'Check the address for a missing letter, or ask the person who shared it to send the link again.',
  },
  page: {
    title: "This page doesn't exist",
    body: 'Check the address, or go back to the start.',
  },
};

export function NotFoundPage({ kind = 'page' }: { kind?: keyof typeof copy }) {
  const { title, body } = copy[kind];
  return (
    <main className="mx-auto grid min-h-dvh max-w-[676px] content-center px-7 py-10">
      <title>Page not found | Openslot</title>
      <p className="text-[clamp(112px,30vw,168px)] leading-[0.85] font-extrabold tracking-[-0.06em] text-pine">404</p>
      <div aria-hidden="true" className="my-8 h-[22px] rounded-[5px] bg-line" />
      <h1 className="text-4xl leading-[1.15] font-extrabold tracking-[-0.03em]">{title}</h1>
      <p className="mt-3 mb-6 max-w-[48ch] text-lg text-muted">{body}</p>
      <Link
        to="/"
        className="inline-flex h-[50px] items-center justify-self-start rounded-[10px] bg-pine px-6 font-bold text-white hover:bg-pine-deep"
      >
        Go to Openslot
      </Link>
    </main>
  );
}
