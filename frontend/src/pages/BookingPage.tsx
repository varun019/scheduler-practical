import { useParams } from 'react-router';
import { ApiError } from '../api/client';
import { Logo } from '../components/Logo';
import { PageError, PageLoading } from '../components/PageStatus';
import { BookingFlow } from '../features/booking/BookingFlow';
import { useBookingPage } from '../features/booking/queries';
import { NotFoundPage } from './NotFoundPage';

export function BookingPage() {
  const { slug = '' } = useParams();
  const page = useBookingPage(slug);

  if (page.isPending) return <PageLoading />;
  if (page.error instanceof ApiError && page.error.status === 404) return <NotFoundPage kind="link" />;
  if (!page.data) return <PageError message={page.error.message} onRetry={() => page.refetch()} />;

  return (
    <main className="mx-auto max-w-[1040px] px-5 pt-8 pb-10">
      <title>{`Book with ${page.data.hostName} | Openslot`}</title>
      <Logo className="mb-9 text-base" />
      <BookingFlow key={slug} slug={slug} page={page.data} />
    </main>
  );
}
