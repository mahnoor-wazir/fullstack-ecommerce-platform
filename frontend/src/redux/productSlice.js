import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  products: [],
  product: { reviews: [] },
  loading: false,
  error: null,
  success: false // for CRUD completions
};

const productSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    productRequest(state) {
      state.loading = true;
      state.error = null;
      state.success = false;
    },
    productListSuccess(state, action) {
      state.loading = false;
      state.products = action.payload;
    },
    productDetailsSuccess(state, action) {
      state.loading = false;
      state.product = action.payload;
    },
    productCrudSuccess(state) {
      state.loading = false;
      state.success = true;
    },
    productFail(state, action) {
      state.loading = false;
      state.error = action.payload;
      state.success = false;
    },
    productReset(state) {
      state.product = { reviews: [] };
      state.error = null;
      state.success = false;
    }
  }
});

export const {
  productRequest,
  productListSuccess,
  productDetailsSuccess,
  productCrudSuccess,
  productFail,
  productReset
} = productSlice.actions;

export default productSlice.reducer;
