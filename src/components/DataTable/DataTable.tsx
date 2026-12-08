import React, { useEffect, useMemo, useState } from 'react';
import './data-table.css'
import Pagination from './Pagination';


type ColumnConfig<T, K extends keyof T> = {
  id: K;
  label: string;
  isHidden?: boolean;
  isSortable?: boolean;
  renderer?: (value: T[K], row?: T, rowIdx?: number) => React.ReactNode;
  filter?: {
    enabled?: boolean
  },
  width: number
}

type DataTableProps<T, K extends keyof T> = {
  data: T[];
  columns: ColumnConfig<T, K>[];
  uniqueIdentifierField?: K;
  showRowSelection: boolean;
  showFilters: boolean;
  pagination: PaginationConfig
}

type PaginationConfig = {
  enabled: boolean;
  recordsPerPage: number;
}

type SortDir = 'ASC' | 'DSC';

type DataTableHeaderProps<T, K extends keyof T> = {
  columns: ColumnConfig<T, K>[];
  /* sortBy: string;
  sortDir: SortDir; */
  onSort: (colId: K) => void,
  sort: {
    by: K | null,
    dir: SortDir
  };
  handleOnAllSelect: () => void;
  handleOnFilter: (field: K, value: string) => void;
  data: T[],
  selectedIs: string[],
  uniqueIdentifierField?: K;
};


function DataTableHeader<T, K extends keyof T>(props: DataTableHeaderProps<T, K>) {
  const { columns, onSort, sort, handleOnAllSelect, data, selectedIs, uniqueIdentifierField, showRowSelection, handleOnFilter } = props;

  const isAllChecked = useMemo(() => uniqueIdentifierField !== undefined
    ? data.every((item: T) => selectedIs.includes(String(item[uniqueIdentifierField])))
    : false, [uniqueIdentifierField, data, selectedIs]);

  return (<>
    {/*  <colgroup>
    {columns.map((column) => (
      <col
        key={column.id}
        style={{ width: column.width }}
      />
    ))}
  </colgroup> */}
    <thead>
      <tr>
        {showRowSelection && <th key={`select-all`}>
          <input type='checkbox' checked={isAllChecked} onChange={handleOnAllSelect} />
        </th>}
        {columns.map((column, colIdx) => {
          const { width } = column;
          return <th style={{
            width: width,
          }} key={colIdx} onClick={() => onSort(column.id)}>
            {column.label} <span>{sort.by === column.id ? (sort.dir === 'ASC' ? '↑' : '↓') : ''} </span>
          </th>
        })}
      </tr>

      <tr>
        {showRowSelection && <th key={`select-all`}>

        </th>}
        {columns.map((column, colIdx) => {
          const { filter, label, id } = column;
          const { width } = column;

          return (<th key={colIdx}>
            {filter?.enabled &&
              <input id={`dt-filter-${String(id)}`} style={{ width: width }} placeholder={`Search ${label}...`} className={`dt-filter`} onChange={e => handleOnFilter(id, e.target.value)} />
            }
          </th>)
        })}
      </tr>
    </thead>
  </>);
}

type DataTableBodyProps<T, K extends keyof T> = {
  columns: ColumnConfig<T, K>[];
  data: T[];
  handleOnRowSelect: (id: string) => void;
  selectedIs: string[];
  uniqueIdentifierField: K | undefined
};

function DataTableBody<T, K extends keyof T>(props: DataTableBodyProps<T, K>) {
  const { columns, data, selectedIs, handleOnRowSelect, uniqueIdentifierField, showRowSelection } = props;

  return (<>
    <tbody>

      {data.length ? data.map((rowData, rowIdx) => {
        const isChecked = uniqueIdentifierField ? selectedIs.includes(String(rowData[uniqueIdentifierField])) : false;

        return (<tr key={rowIdx} onDoubleClick={() => uniqueIdentifierField ? handleOnRowSelect(String(rowData[uniqueIdentifierField])) : null}>
          {showRowSelection && <td key={`select-${rowIdx}`}>
            <input type='checkbox' checked={isChecked} onChange={() => uniqueIdentifierField ? handleOnRowSelect(String(rowData[uniqueIdentifierField])) : null} />
          </td>}
          {columns.map((col, colIdx) => <>
            <td key={`${rowIdx}-${colIdx}`}>
              {col?.renderer ? col?.renderer(String(rowData[col.id])) : String(rowData[col.id])}
            </td>
          </>)}
        </tr>);
      })
        : <>
          <tr>
            <td colSpan={columns.length + (showRowSelection ? 1 : 0)} style={{ textAlign: 'center' }}>
              <h4>No results</h4>
            </td>
          </tr>
        </>}
    </tbody>
  </>);
}

type Filter<K extends PropertyKey> = Partial<Record<K, string>>;

function DataTable<T, K extends keyof T>(props: DataTableProps<T, K>) {
  const { columns, data, uniqueIdentifierField, showRowSelection = false, pagination } = props;

  const [sortBy, setSortBy] = useState<K | null>(null);
  const [sortDir, setSortDir] = useState<SortDir>('ASC');
  const [selectedIs, setSelectedIds] = useState<string[]>([]);

  const [filtersApplied, setFiltersApplied] = useState<Filter<K> | null>(null);

  const [paginatedData, setPaginatedData] = useState<T[]>([]);

  useEffect(() => {
    // check for showRowSelection
  }, [showRowSelection, uniqueIdentifierField])

  const validateRowSelection = () => {
    if (!uniqueIdentifierField && showRowSelection) {
      console.error('Error: showRowSelection=true. But uniqueIdentifierField is not passed. Please pass the prop "uniqueIdentifierField"')
    }
  }

  const handleOnSort = (colId: K) => {
    if (sortBy === colId) setSortDir((prev) => prev === 'ASC' ? 'DSC' : 'ASC');
    else
      setSortBy(colId);
  };

  const handleOnRowSelect = (id: string) => {
    validateRowSelection();
    setSelectedIds((prev) => {
      if (prev.includes(id)) {
        return prev.filter((item) => item !== id);
      }
      return [...prev, id];
    })
  }

  const handleOnAllSelect = () => {
    validateRowSelection();
    setSelectedIds((prev) => {
      if (prev.length === data.length) {
        return [];
      }
      return uniqueIdentifierField ? data.map((item) => String(item[uniqueIdentifierField])) : []
    });
  }

  const handleOnFilter = (field: K, value: string) => {
    setFiltersApplied((prevState) => {
      return { ...prevState, [field]: value };
    })
  }



  const filteredData = useMemo(() => {
    if (Object.entries(Object(filtersApplied)).length === 0) return data;

    const applyFilter = (row: T) => {
      return Object.entries(Object(filtersApplied)).every((item) => {
        const [filterName, filterValue] = item;
        return String(row[filterName as K]).toLowerCase().includes(String(filterValue).toLowerCase());
      });
    }
    return data.filter((item) => applyFilter(item))
  }, [data, filtersApplied]);

  // console.log('filteredData', filteredData);

  // console.log(Object.entries(Object(filtersApplied)));

  const sortedData = useMemo(() => sortBy ? [...filteredData].sort((a: T, b: T): number => {
    const aSortBy = a[sortBy];
    const bSortBy = b[sortBy];
    const isAsc = sortDir === 'ASC';

    if (typeof aSortBy === 'number' && typeof bSortBy === 'number') return isAsc ? aSortBy - bSortBy : bSortBy - aSortBy;
    if (typeof aSortBy === 'string' && typeof bSortBy === 'string') return isAsc ? aSortBy.localeCompare(bSortBy) : bSortBy.localeCompare(aSortBy);
    return 0;
  }) : filteredData, [filteredData, sortBy, sortDir]);

  console.log('sortedData', sortedData);
  console.log('paginatedData', paginatedData);



  return (
    <div className='table-container'>
      <div className='table-wrapper'>
        {/* <p>{JSON.stringify(filtersApplied)}</p> */}
        {/* <p>{JSON.stringify(sortDir)}</p> */}
        <table className='data-table'>
          <DataTableHeader
            data={paginatedData}
            columns={columns}
            onSort={handleOnSort}
            sort={{ by: sortBy, dir: sortDir }}
            selectedIs={selectedIs}
            uniqueIdentifierField={uniqueIdentifierField}
            handleOnAllSelect={handleOnAllSelect}
            showRowSelection={showRowSelection}
            handleOnFilter={handleOnFilter}
          />

          <DataTableBody
            data={paginatedData}
            columns={columns}
            handleOnRowSelect={handleOnRowSelect}
            selectedIs={selectedIs}
            uniqueIdentifierField={uniqueIdentifierField}
            showRowSelection={showRowSelection} />
        </table>
      </div>

      {pagination.enabled &&
        <Pagination data={sortedData} pagination={pagination} setPaginatedData={setPaginatedData}
        /* onChangeRecordsPerPage={onChangeRecordsPerPage} */
        />}
    </div>
  )
}

export default DataTable;