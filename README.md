# React Component Design

A small React and TypeScript project with a reusable data table demo.

<img width="2898" height="1440" alt="image" src="https://github.com/user-attachments/assets/4b68c30c-ba9b-4309-95d8-24751c57367d" />


## Getting started

Install the dependencies and start the development server:

```bash
npm install
npm run dev
```

To create a production build or run the linter:

```bash
npm run build
npm run lint
```

## Using the data table

Import `DataTable` and provide rows, column definitions, row selection settings, and pagination settings. Column `id` values should match fields on each row. Set a `width` for every column.

```tsx
import DataTable from './components/DataTable/DataTable';

type Person = {
  id: number;
  name: string;
  email: string;
};

const people: Person[] = [
  { id: 1, name: 'Avery Chen', email: 'avery@example.com' },
  { id: 2, name: 'Jordan Lee', email: 'jordan@example.com' },
];

const columns: {
  id: keyof Person;
  label: string;
  width: number;
  isSortable?: boolean;
  filter?: { enabled?: boolean };
}[] = [
  { id: 'name', label: 'Name', width: 180, isSortable: true },
  { id: 'email', label: 'Email', width: 240, filter: { enabled: true } },
];

export function PeopleTable() {
  return (
    <DataTable<Person, keyof Person>
      data={people}
      columns={columns}
      showRowSelection
      uniqueIdentifierField="id"
      showFilters
      pagination={{ enabled: true, recordsPerPage: 5 }}
    />
  );
}
```

### Props

- `data`: the rows to display.
- `columns`: column definitions. Each column needs an `id`, `label`, and numeric `width`. Set `filter: { enabled: true }` to show a text filter for that column. The table headers support sorting.
- `showRowSelection`: shows selection checkboxes when true. Provide `uniqueIdentifierField` as well so each row can be identified.
- `uniqueIdentifierField`: the field used to identify selected rows. It should have a unique value for each row.
- `showFilters`: accepted by the component; filters are shown for columns whose `filter.enabled` is true.
- `pagination`: set `enabled` to show pagination and provide `recordsPerPage` to set the page size.

Columns can also define a `renderer` to customize cell content. It receives the cell value:

```tsx
{
  id: 'email',
  label: 'Email',
  width: 240,
  renderer: (value) => <a href={`mailto:${value}`}>{value}</a>,
}
```

The included demo is in `src/pages/DataTableDemo.tsx`; the table component and its styles are in `src/components/DataTable/`.
