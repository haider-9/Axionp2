import Loading from '@/loading';

export default function RouteLoading() {
  return (
    <div className="absolute inset-0 grid place-items-center">
      <Loading label="Loading page" />
    </div>
  );
}
