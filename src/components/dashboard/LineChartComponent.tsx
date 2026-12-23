import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import LineChart, { type ChartDataPoint } from './LineChart';

export default function LineChartComponent({ data, paidOrders }: {
  data: ChartDataPoint[];
  paidOrders: number;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Paid order value by day</CardTitle>
        <p className="text-sm text-muted-foreground">
          {paidOrders.toLocaleString()} paid {paidOrders === 1 ? 'order' : 'orders'} over the last 30 days · Pakistan time
        </p>
      </CardHeader>
      <CardContent className="min-w-0 px-2 sm:px-6">
        <LineChart data={data} color="var(--color-logo)" height={280} />
      </CardContent>
    </Card>
  );
}
