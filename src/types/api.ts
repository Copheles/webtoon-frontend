export type ApiSuccess<T> = {
  message: string;
  data: T;
};

export type ApiErrorResponse = {
  status: "error";
  message: string;
  statusCode: number;
};

export type PaginationMeta = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
};
