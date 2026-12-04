import { rowSortingFeature, tableFeatures, useTable } from '@tanstack/react-table'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

const features = tableFeatures({ rowSortingFeature })
const NO_SORTING = []
const ARIA_SORT = { asc: 'ascending', desc: 'descending' }

/**
 * Renders TanStack columns with shadcn markup. Sorting is done by the server:
 * pass `sorting` and `onSortingChange` to make headers clickable.
 */
export function DataTable({
  columns,
  data,
  sorting = NO_SORTING,
  onSortingChange,
  emptyMessage = 'No results.',
}) {
  const table = useTable({
    features,
    columns,
    data,
    state: { sorting },
    onSortingChange,
    manualSorting: true,
    enableSorting: Boolean(onSortingChange),
    enableSortingRemoval: false,
  })
  const rows = table.getRowModel().rows

  return (
    <Table>
      <TableHeader>
        {table.getHeaderGroups().map((group) => (
          <TableRow key={group.id}>
            {group.headers.map((header) => (
              <TableHead key={header.id} aria-sort={ARIA_SORT[header.column.getIsSorted()]}>
                {header.column.getCanSort() ? (
                  <button
                    type="button"
                    className="inline-flex cursor-pointer items-center gap-1 font-medium"
                    onClick={header.column.getToggleSortingHandler()}
                  >
                    <table.FlexRender header={header} />
                    <span aria-hidden="true">
                      {{ asc: '↑', desc: '↓' }[header.column.getIsSorted()]}
                    </span>
                  </button>
                ) : (
                  <table.FlexRender header={header} />
                )}
              </TableHead>
            ))}
          </TableRow>
        ))}
      </TableHeader>
      <TableBody>
        {rows.map((row) => (
          <TableRow key={row.id}>
            {row.getAllCells().map((cell) => (
              <TableCell key={cell.id}>
                <table.FlexRender cell={cell} />
              </TableCell>
            ))}
          </TableRow>
        ))}
        {rows.length === 0 && (
          <TableRow>
            <TableCell colSpan={columns.length} className="text-center text-muted-foreground">
              {emptyMessage}
            </TableCell>
          </TableRow>
        )}
      </TableBody>
    </Table>
  )
}
