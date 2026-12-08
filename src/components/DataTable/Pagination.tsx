import React, { useEffect, useState } from 'react'

type PaginationConfig = {
    enabled: boolean;
    recordsPerPage: number;
}

type PaginationProps<T> = {
    data: T[],
    pagination: PaginationConfig,
    setPaginatedData: (d: T[]) => void
};

const RECORDS_PER_PAGE = [5, 10, 20, 50, 100];

function Pagination<T>(props: PaginationProps<T>) {
    const { data, pagination, setPaginatedData } = props;
    const [localRecordsPerPage, setLocalRecordsPerPage] = useState(5);

    const [pageState, setPageState] = useState({ data, page: 0 });
    const currentPage = pageState.data === data ? pageState.page : 0;

    const { recordsPerPage = localRecordsPerPage } = pagination;

    const startIdx = currentPage * recordsPerPage;
    const endIdx = startIdx + recordsPerPage;

    console.log("Pagination", { data, startIdx, endIdx, currentPage });

    useEffect(() => {
        const paginatedData = recordsPerPage ? data.slice(startIdx, endIdx) : data;
        console.log('paginatedData', paginatedData);
        setPaginatedData(paginatedData);
    }, [data, endIdx, recordsPerPage, setPaginatedData, startIdx]);


    const totalPages = Math.ceil(data.length / (recordsPerPage || 1));

    const paginatedPages = Array.from({ length: totalPages }).map((_, idx) => idx)

    const gotoPage = (pageNo: number) => {
        setPageState({ data, page: pageNo });
    }

    const onChangeRecordsPerPage = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setLocalRecordsPerPage(Number(e.target.value));
    }

    return (
        <div>
            {<div className='dt-pagination-container'>
                <div style={{ display: 'flex', gap: '1em', flex: 6, justifyContent: 'center' }}>
                    <button disabled={currentPage === 0} className={currentPage === 0 ? 'page-btn-disabled' : 'page-btn'} onClick={() => gotoPage(currentPage - 1)}>←</button>

                    {paginatedPages.map((page) => {
                        const isCurrentPage = currentPage === page;
                        return <button disabled={isCurrentPage} onClick={() => gotoPage(page)} className={isCurrentPage ? 'page-btn current' : 'page-btn'}>{page + 1}</button>
                    })}


                    <button disabled={totalPages === 0 || (currentPage + 1 === totalPages)} className={currentPage + 1 === totalPages ? 'page-btn-disabled' : 'page-btn'} onClick={() => gotoPage(currentPage + 1)}>→</button>
                </div>
                {!recordsPerPage && <div style={{ display: 'flex', gap: '1em', flex: 1, justifyContent: 'flex-end' }}>
                    <label>Records per page: </label>
                    <select value={localRecordsPerPage} onChange={onChangeRecordsPerPage} >
                        {RECORDS_PER_PAGE.map((item) => <option>{item}</option>)}
                    </select>
                </div>}
            </div>}
        </div>
    )
}

export default Pagination