import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./auth-slice"
import adminProductSlice from "./admin/product-slice"
import shopProductSlice from "./shop/products-slice"


const store = configureStore({
    reducer:{
        auth : authReducer,
        adminProduct : adminProductSlice,
        shopProduct : shopProductSlice
    }
})

export default store