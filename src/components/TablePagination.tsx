interface PaginationProps {
  page: number;
  rowsPerPage: number;
  count: number;
  onPageChange: (event: unknown, newPage: number) => void; // accept event too
}

export default function TablePagination({
  page,
  rowsPerPage,
  count,
  onPageChange,
}: PaginationProps) {
  const totalPages = Math.ceil(count / rowsPerPage);
  const from = page * rowsPerPage + 1;
  const to = Math.min((page + 1) * rowsPerPage, count);

  return (
    <div className="flex justify-between items-center text-[#A1A1AA] text-sm px-4 md:px-6 py-4 md:py-5">
      {/* Left */}
      <span>
        {from} — {to} of {count} results
      </span>

      {/* Right */}
      <div className="flex items-center gap-6">
        <span>
          {page + 1} of {totalPages} pages
        </span>
        <button
          onClick={() => onPageChange(null, page - 1)}
          disabled={page === 0}
          style={{ color: page === 0 ? "#52525B" : "#A1A1AA" }}
        >
          Prev
        </button>
        <button
          onClick={() => onPageChange(null, page + 1)}
          disabled={page >= totalPages - 1}
          style={{ color: page >= totalPages - 1 ? "#52525B" : "#A1A1AA" }}
        >
          Next
        </button>
      </div>
    </div>
  );
}
