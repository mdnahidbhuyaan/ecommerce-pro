import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";

const initialState = {
  isLoading: false,
  isOrderDetailsLoading: false,
  orderId: null,
  orderList: [],
  orderDetails: null,
  error: null,
};

// CREATE NEW ORDER
export const createNewOrder = createAsyncThunk(
  "/order/createNewOrder",
  async (orderData, { rejectWithValue }) => {
    try {
      const response = await axios.post(
        "http://localhost:5000/api/shop/order/create",
        orderData,
        { withCredentials: true },
      );

      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data || { message: error.message },
      );
    }
  },
);

// GET ALL ORDERS BY USER
export const getAllOrdersByUserId = createAsyncThunk(
  "/order/getAllOrdersByUserId",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get(
        "http://localhost:5000/api/shop/order/list",
        { withCredentials: true },
      );

      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data || { message: error.message },
      );
    }
  },
);

// GET SINGLE ORDER DETAILS
export const getOrderDetails = createAsyncThunk(
  "/order/getOrderDetails",
  async (id, { rejectWithValue }) => {
    try {
      const response = await axios.get(
        `http://localhost:5000/api/shop/order/details/${id}`,
        { withCredentials: true },
      );

      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data || { message: error.message },
      );
    }
  },
);

// ORDER SLICE
const shoppingOrderSlice = createSlice({
  name: "shoppingOrderSlice",
  initialState,

  reducers: {
    resetOrderDetails: (state) => {
      state.orderDetails = null;
      state.isOrderDetailsLoading = false;
    },

    resetOrderState: (state) => {
      state.orderId = null;
      state.orderDetails = null;
      state.error = null;
      state.isOrderDetailsLoading = false;
    },
  },

  extraReducers: (builder) => {
    builder

      // CREATE ORDER
      .addCase(createNewOrder.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createNewOrder.fulfilled, (state, action) => {
        state.isLoading = false;
        state.orderId = action.payload.data?._id || null;
        state.orderDetails = action.payload.data || null;
      })
      .addCase(createNewOrder.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload?.message || action.error.message;
      })

      // GET ALL ORDERS
      .addCase(getAllOrdersByUserId.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(getAllOrdersByUserId.fulfilled, (state, action) => {
        state.isLoading = false;
        state.orderList = action.payload.data || [];
      })
      .addCase(getAllOrdersByUserId.rejected, (state, action) => {
        state.isLoading = false;
        state.orderList = [];
        state.error = action.payload?.message || action.error.message;
      })

      // GET SINGLE ORDER DETAILS
      .addCase(getOrderDetails.pending, (state) => {
        state.isOrderDetailsLoading = true;
        state.orderDetails = null;
        state.error = null;
      })
      .addCase(getOrderDetails.fulfilled, (state, action) => {
        state.isOrderDetailsLoading = false;
        state.orderDetails = action.payload.data || null;
      })
      .addCase(getOrderDetails.rejected, (state, action) => {
        state.isOrderDetailsLoading = false;
        state.orderDetails = null;
        state.error = action.payload?.message || action.error.message;
      });
  },
});

export const { resetOrderDetails, resetOrderState } =
  shoppingOrderSlice.actions;

export default shoppingOrderSlice.reducer;
