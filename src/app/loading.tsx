import Loading from '@/loading';

export default function RouteLoading() {
  return (
    <div data-route-loading className="grid min-h-[70svh] place-items-center">
      <Loading label="Loading page" />
    </div>
  );
}
