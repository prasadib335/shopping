import { createSlice } from "@reduxjs/toolkit";
import type { Cart, CartState } from "../types/Cart";
import {fetchCart,addQuantity,removeQuantity,deleteFromCart, addProductToCart, clearProductFromCart, clearAllProductsFromCart } from "../thunks/cartThunks";

const initialState : CartState = {
        cart : {
                cartId: 0,
                userId: 0,  
                totalAmount: 0,
                items: []
        },
        loading : false,
        error : null
};

// Applies a quantity change locally: updates the item's quantity, subtotal and the cart total.
// Quantity never drops below 1, matching the decrease button's disabled state.
function adjustQuantity(state: CartState, productId: number, delta: number) {
        const item = state.cart.items.find((i) => i.productId === productId);

        if (!item) return;

        const newQuantity = item.quantity + delta;

        if (newQuantity < 1) return;

        item.quantity = newQuantity;
        item.subTotal = item.price * newQuantity;
        state.cart.totalAmount += item.price * delta;
}

const cartSlice = createSlice({
          name : "cart",
          initialState,
          reducers : {
               
          },
          extraReducers(builder) {
                builder.addCase(fetchCart.fulfilled,(state : CartState,action) => {
                        const cart: Cart = action.payload;
                        state.cart = cart;
                        state.loading = false;
                        state.error = null;
                        
                })
                .addCase(fetchCart.rejected,(state) => {
                       state.error = "something went wrong";
                       state.loading = false;
                })
                .addCase(fetchCart.pending,(state) => {
                       // Only show the full-page loader when there is nothing to display yet
                       state.loading = state.cart.items.length === 0;
                });

                // Optimistic update: change the quantity immediately, undo it if the API call fails.
                // Matching items by productId keeps the reversal safe if the item was removed meanwhile.

                builder.addCase(addQuantity.pending,(state, action) => {
                        adjustQuantity(state, action.meta.arg.productId, 1);
                        state.error = null;
                })
                .addCase(addQuantity.rejected,(state, action) => {
                        adjustQuantity(state, action.meta.arg.productId, -1);
                        state.error = "something went wrong";
                })

                builder.addCase(removeQuantity.pending,(state, action) => {
                        adjustQuantity(state, action.meta.arg.productId, -1);
                        state.error = null;
                })
                .addCase(removeQuantity.rejected,(state, action) => {
                        adjustQuantity(state, action.meta.arg.productId, 1);
                        state.error = "something went wrong";
                })

                builder.addCase(deleteFromCart.fulfilled,(state) => {
                        state.error = null;
                })
                .addCase(deleteFromCart.rejected,(state) => {
                        state.error = "something went wrong";
                })

                builder.addCase(addProductToCart.fulfilled,(state) => {
                        state.error = null;
                })
                .addCase(addProductToCart.rejected,(state) => {
                        state.error = "something went wrong";
                })

                builder.addCase(clearProductFromCart.fulfilled,(state) => {
                        state.error = null;
                })
                .addCase(clearProductFromCart.rejected,(state) => {
                        state.error = "something went wrong";
                })

                builder.addCase(clearAllProductsFromCart.fulfilled,(state) => {
                        state.error = null;
                })
                .addCase(clearAllProductsFromCart.rejected,(state) => {
                        state.error = "something went wrong";
                })
   
          },
});

const cartReducer = cartSlice.reducer;

export default cartReducer;




