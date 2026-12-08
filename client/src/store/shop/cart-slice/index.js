import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  cartItems: [],
  isLoading: false,
};




const shoppingCartSlice = createSlice({
  name: "shoppingCart",
  initialState,
});