import { api } from "../utils/api";

// Public festive theme setting (returns { activeTheme, updatedAt }).
const FestiveApi = api.injectEndpoints({
  overrideExisting: false,
  endpoints: (builder) => ({
    getFestiveTheme: builder.query({
      query: () => ({ url: "/festive-theme", method: "GET" }),
    }),
  }),
});

export const { useGetFestiveThemeQuery } = FestiveApi;
export default FestiveApi;
