/* eslint-disable no-unused-vars */
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";

const initialState = {
  isLoading: false,
  productList: [],
  productDetails: null,
};
export const fetchAllFilteredProducts = createAsyncThunk(
  "/products/fetchAllProducts",
  async () => {
    console.log(fetchAllFilteredProducts, "fetchAllFilteredProducts");

    const result = await axios.get(
      "http://localhost:5000/api/shop/product/get",
    );
    console.log("result", result);
    return result?.data;
  },
);

const shopProductSlice = createSlice({
  name: "shoppingProducts",
  initialState,
  extraReducers: (builder) => {
    builder
      .addCase(fetchAllFilteredProducts.pending, (state, action) => {
        state.isLoading = true;
      })
      .addCase(fetchAllFilteredProducts.fulfilled, (state, action) => {
       
        state.isLoading = false;
        state.productList = action.payload.data
      })
      .addCase(fetchAllFilteredProducts.rejected, (state, action) => {
        state.isLoading = false;
        state.productList = [];
      });
  },
});

export default shopProductSlice.reducer;
