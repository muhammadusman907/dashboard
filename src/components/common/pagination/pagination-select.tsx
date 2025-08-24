const PaginationSelect = (props: any) => {
  return (
    <div className="flex items-center space-x-2">
      <p className="text-sm font-medium">Rows per page</p>
      <select
        title="pagination"
        value={`${props.rows}`}
        className="border rounded-sm p-1"
        onChange={props.onChange}
      >
        {[10, 20, 30, 40, 50, 100].map((pageSize) => (
          <option key={pageSize} value={`${pageSize}`}>
            {pageSize}
          </option>
        ))}
      </select>
    </div>
  )
}

export default PaginationSelect
