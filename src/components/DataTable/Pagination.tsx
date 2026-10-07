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

function Pagination<T>(props: PaginationProps<T>) {
    const { data, pagination, setPaginatedData } = props;

    const [currentPage, setCurrentPage] = useState(0);

    const startIdx = currentPage * pagination.recordsPerPage;
    const endIdx = startIdx + pagination.recordsPerPage;


    useEffect(() => {
        const paginatedData = pagination.recordsPerPage ? data.slice(startIdx, endIdx) : data;
        setPaginatedData(paginatedData);
    }, [data, endIdx, pagination.recordsPerPage, setPaginatedData, startIdx]);


    const totalPages = Math.ceil(data.length / (pagination.recordsPerPage || 1));

    const paginatedPages = Array.from({ length: totalPages }).map((_, idx) => idx)

    const gotoPage = (pageNo: number) => {
        setCurrentPage(pageNo);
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
                <div style={{ display: 'flex', gap: '1em', flex: 1, justifyContent: 'flex-end' }}>
                    <label>Records per page: </label>
                    <select value="Records per page">
                        <option>5</option>
                        <option>10</option>
                        <option>20</option>
                        <option>50</option>
                        <option>100</option>
                    </select>
                </div>
            </div>}
        </div>
    )
}

export default Pagination