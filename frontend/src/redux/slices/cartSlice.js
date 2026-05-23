import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { cartAPI } from '../../services/api';

// ── Async thunks ────────────────────────────────────────
export const fetchCart = createAsyncThunk('cart/fetch', async (_, { rejectWithValue }) => {
  try {
    const res = await cartAPI.get();
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch cart');
  }
});

export const addToCart = createAsyncThunk('cart/add', async (data, { rejectWithValue }) => {
  try {
    const res = await cartAPI.add(data);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to add to cart');
  }
});

export const updateCartItem = createAsyncThunk('cart/update', async ({ productId, quantity }, { rejectWithValue }) => {
  try {
    const res = await cartAPI.update(productId, quantity);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to update cart');
  }
});

export const removeFromCart = createAsyncThunk('cart/remove', async (productId, { rejectWithValue }) => {
  try {
    const res = await cartAPI.remove(productId);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to remove item');
  }
});

export const clearCart = createAsyncThunk('cart/clear', async (_, { rejectWithValue }) => {
  try {
    await cartAPI.clear();
    return null;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to clear cart');
  }
});

// ── Slice ────────────────────────────────────────────────
const cartSlice = createSlice({
  name: 'cart',
  initialState: {
    items: [],
    total: 0,
    itemCount: 0,
    isOpen: false,
    loading: false,
    error: null,
  },
  reducers: {
    toggleCartSidebar(state) { state.isOpen = !state.isOpen; },
    openCart(state) { state.isOpen = true; },
    closeCart(state) { state.isOpen = false; },
    clearError(state) { state.error = null; },
    resetCart(state) {
      state.items = []; state.total = 0; state.itemCount = 0;
    },
  },
  extraReducers: (builder) => {
    const updateCartState = (state, action) => {
      state.loading = false;
      const cart = action.payload?.cart;
      if (cart) {
        state.items = cart.items || [];
        state.total = cart.total || 0;
        state.itemCount = (cart.items || []).reduce((sum, item) => sum + item.quantity, 0);
      }
    };

    builder
      .addCase(fetchCart.pending, (state) => { state.loading = true; })
      .addCase(fetchCart.fulfilled, updateCartState)
      .addCase(fetchCart.rejected, (state, action) => { state.loading = false; state.error = action.payload; });

    builder
      .addCase(addToCart.pending, (state) => { state.loading = true; })
      .addCase(addToCart.fulfilled, updateCartState)
      .addCase(addToCart.rejected, (state, action) => { state.loading = false; state.error = action.payload; });

    builder
      .addCase(updateCartItem.fulfilled, updateCartState)
      .addCase(removeFromCart.fulfilled, updateCartState);

    builder
      .addCase(clearCart.fulfilled, (state) => {
        state.items = []; state.total = 0; state.itemCount = 0;
      });
  },
});

export const { toggleCartSidebar, openCart, closeCart, clearError, resetCart } = cartSlice.actions;
export default cartSlice.reducer;
