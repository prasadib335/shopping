import { createSlice } from "@reduxjs/toolkit";

import type { ProductState } from "../types/Product";

import {
    createProduct,
    deleteProduct,
    fetchProductById,
    fetchProducts,
    updateProduct
} from "../thunks/productThunk";


const initialState: ProductState = {

    products: [],

    page: null,

    singleProduct: null,

    loading: false,

    error: null,

    currentFetchRequestId: null

};


const productSlice = createSlice({

    name: "product",

    initialState,

    reducers: {

    },

    extraReducers(builder) {


        // =================================
        // FETCH ALL PRODUCTS
        // =================================

        builder

            .addCase(fetchProducts.fulfilled, (state, action) => {

                if (action.meta.requestId !== state.currentFetchRequestId) {
                    return;
                }

                // Page 0 starts a fresh list; later pages are appended (infinite scroll)

                const pageNo = action.meta.arg?.pageNo ?? 0;

                if (pageNo > 0) {

                    state.products.push(...action.payload.content);

                } else {

                    state.products = action.payload.content;

                }

                state.page = action.payload;

                state.loading = false;

                state.currentFetchRequestId = null;

            })

            .addCase(fetchProducts.pending, (state, action) => {

                state.loading = true;

                state.error = null;

                state.currentFetchRequestId = action.meta.requestId;

                if ((action.meta.arg?.pageNo ?? 0) === 0) {
                    state.products = [];
                    state.page = null;
                }

            })

            .addCase(fetchProducts.rejected, (state, action) => {

                if (action.meta.requestId !== state.currentFetchRequestId) {
                    return;
                }

                state.loading = false;

                state.currentFetchRequestId = null;

                if (action.meta.aborted) {
                    return;
                }

                state.error = "Something went wrong";

            });


        // =================================
        // FETCH PRODUCT BY ID
        // =================================

        builder

            .addCase(fetchProductById.fulfilled, (state, action) => {

                state.singleProduct = action.payload;

                state.loading = false;

            })

            .addCase(fetchProductById.pending, (state) => {

                state.loading = true;

                state.error = null;

            })

            .addCase(fetchProductById.rejected, (state) => {

                state.error = "Something went wrong";

                state.loading = false;

            });


        // =================================
        // CREATE PRODUCT
        // =================================

        builder

            .addCase(createProduct.pending, (state) => {

                state.loading = true;

                state.error = null;

            })

            .addCase(createProduct.fulfilled, (state, action) => {

                state.products.push(action.payload);

                state.loading = false;

            })

            .addCase(createProduct.rejected, (state) => {

                state.loading = false;

                state.error = "Unable to create product.";

            });


        // =================================
        // UPDATE PRODUCT
        // =================================

        builder

            .addCase(updateProduct.pending, (state) => {

                state.loading = true;

                state.error = null;

            })

            .addCase(updateProduct.fulfilled, (state, action) => {

                // Update currently selected product

                state.singleProduct = action.payload;


                // Find the product in products[]

                const index = state.products.findIndex(
                    (product) =>
                        product.productId === action.payload.productId
                );


                // Replace old product with updated product

                if (index !== -1) {

                    state.products[index] = action.payload;

                }


                state.loading = false;

            })

            .addCase(updateProduct.rejected, (state) => {

                state.loading = false;

                state.error = "Unable to update product.";

            });

            builder

                .addCase(deleteProduct.pending, (state) => {

                    state.loading = true;

                    state.error = null;

                })

                .addCase(deleteProduct.fulfilled, (state, action) => {

                    state.products = state.products.filter(
                        (product) => product.productId !== action.payload
                    );

                    state.loading = false;

                })

                .addCase(deleteProduct.rejected, (state) => {

                    state.loading = false;

                    state.error = "Unable to delete product.";

                });

    }

});


const productReducer = productSlice.reducer;

export default productReducer;

