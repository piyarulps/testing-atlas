import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export const paymentApi = createApi({
  reducerPath: "paymentApi",
  baseQuery: fetchBaseQuery({ baseUrl: "https://your-api-base-url.com/" }),
  endpoints: (builder) => ({
    getPaymentMethods: builder.query<unknown[], void>({
      query: () => "payment-methods",
    }),
    // Add more endpoints as needed
  }),
});

export const { useGetPaymentMethodsQuery } = paymentApi;
