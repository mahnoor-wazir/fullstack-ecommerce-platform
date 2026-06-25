import { createSlice } from '@reduxjs/toolkit';

const cartItemsFromStorage = localStorage.getItem('cartItems')
  ? JSON.parse(localStorage.getItem('cartItems'))
  : [];

const shippingAddressFromStorage = localStorage.getItem('shippingAddress')
  ? JSON.parse(localStorage.getItem('shippingAddress'))
  : { address: '', city: '', postalCode: '', country: '' };

const paymentMethodFromStorage = localStorage.getItem('paymentMethod')
  ? JSON.parse(localStorage.getItem('paymentMethod'))
  : 'Card Simulator';

const initialState = {
  cartItems: cartItemsFromStorage,
  shippingAddress: shippingAddressFromStorage,
  paymentMethod: paymentMethodFromStorage
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    cartAddItem(state, action) {
      const item = action.payload; // { product (id), name, price, image, stock, quantity }
      const existItem = state.cartItems.find(x => x.product === item.product);

      if (existItem) {
        state.cartItems = state.cartItems.map(x =>
          x.product === existItem.product ? item : x
        );
      } else {
        state.cartItems.push(item);
      }
      localStorage.setItem('cartItems', JSON.stringify(state.cartItems));
    },
    cartRemoveItem(state, action) {
      const id = action.payload; // product id
      state.cartItems = state.cartItems.filter(x => x.product !== id);
      localStorage.setItem('cartItems', JSON.stringify(state.cartItems));
    },
    cartSaveShippingAddress(state, action) {
      state.shippingAddress = action.payload;
      localStorage.setItem('shippingAddress', JSON.stringify(action.payload));
    },
    cartSavePaymentMethod(state, action) {
      state.paymentMethod = action.payload;
      localStorage.setItem('paymentMethod', JSON.stringify(action.payload));
    },
    cartClear(state) {
      state.cartItems = [];
      localStorage.removeItem('cartItems');
    }
  }
});

export const {
  cartAddItem,
  cartRemoveItem,
  cartSaveShippingAddress,
  cartSavePaymentMethod,
  cartClear
} = cartSlice.actions;

export default cartSlice.reducer;
