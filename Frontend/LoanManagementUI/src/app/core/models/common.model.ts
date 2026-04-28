export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  errors?: string[];
}

export interface PagedList<T> {
  items: T[];
  totalCount: number;
  pageNumber: number;
  pageSize: number;
  totalPages?: number;
}

export interface BaseFilterRequest {
  pageNumber: number;
  pageSize: number;
  sortExpression?: string;
  sortDirection?: string;
  searchText?: string;
  fromDate?: string;
  toDate?: string;
}
