import { Check, Minus } from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { COMPARISON, type CellValue } from '@/lib/membership-data';

function CellValueView({ value }: { value: CellValue }) {
  if (value === true) {
    return <Check className="mx-auto size-4 text-primary" aria-label="支持" />;
  }
  if (value === false) {
    return <Minus className="mx-auto size-4 text-muted-foreground/50" aria-label="不支持" />;
  }
  return <span className="text-sm text-foreground">{value}</span>;
}

/** 三档功能对比表。 */
export function FeatureComparison() {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="w-[40%] text-foreground">功能</TableHead>
          <TableHead className="text-center text-foreground">免费版</TableHead>
          <TableHead className="text-center text-primary">Pro</TableHead>
          <TableHead className="text-center text-primary">Pro+</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {COMPARISON.map((row) => (
          <TableRow key={row.feature}>
            <TableCell className="font-medium">{row.feature}</TableCell>
            <TableCell className="text-center">
              <CellValueView value={row.free} />
            </TableCell>
            <TableCell className="text-center">
              <CellValueView value={row.pro} />
            </TableCell>
            <TableCell className="text-center">
              <CellValueView value={row.pro_plus} />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
