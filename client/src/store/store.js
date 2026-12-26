import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./auth-slice"
import adminProductSlice from "./admin/product-slice"
import adminOrderSlice from "./admin/order-slice"
import shopProductSlice from "./shop/products-slice"
import shopCartSlice from "./shop/cart-slice"
import shopAddressSlice from "./shop/address-slice"
import shopOrderSlice from "./shop/order-slice"


const store = configureStore({
    reducer:{
        auth : authReducer,
        adminProduct : adminProductSlice,
        adminOrder : adminOrderSlice,
        shopProduct : shopProductSlice,
        shopCart : shopCartSlice,
        shopAddress : shopAddressSlice,
        shopOrder : shopOrderSlice
    }
})

export default store