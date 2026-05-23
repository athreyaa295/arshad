import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { orderAPI, paymentAPI } from '../../services/api';

export const placeOrder = createAsyncThunk('orders/place', async (data, { rejectWithValue }) => {
  try {
    const res = await orderAPI.create(data);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to place order');
  }
});

export const fetchMyOrders = createAsyncThunk('orders/fetchMy', async (_, { rejectWithValue }) => {
  try {
    const res = await orderAPI.getMyOrders();
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch orders');
  }
});

export const fetchOrder = createAsyncThunk('orders/fetchOne', async (id, { rejectWithValue }) => {
  try {
    const res = await orderAPI.getById(id);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Order not found');
  }
});

export const createCheckoutSession = createAsyncThunk('orders/checkout', async (data, { rejectWithValue }) => {
  try {
    const res = await paymentAPI.createCheckoutSession(data);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Checkout failed');
  }
});

const orderSlice = createSlice({
  name: 'orders',
  initialState: {
    orders: [],
    currentOrder: null,
    checkoutSession: null,
    loading: false,
    error: null,
  },
  reducers: {
    clearOrderError(state) { state.error = null; },
    clearCurrentOrder(state) { state.currentOrder = null; },
    clearCheckoutSession(state) { state.checkoutSession = null; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(placeOrder.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(placeOrder.fulfilled, (state, action) => {
        state.loading = false;
        state.currentOrder = action.payload.order;
        state.orders.unshift(action.payload.order);
      })
      .addCase(placeOrder.rejected, (state, action) => {
        state.loading = false; state.error = action.payload;
      });

    builder
      .addCase(fetchMyOrders.pending, (state) => { state.loading = true; })
      .addCase(fetchMyOrders.fulfilled, (state, action) => {
        state.loading = false; state.orders = action.payload.orders;
      })
      .addCase(fetchMyOrders.rejected, (state, action) => {
        state.loading = false; state.error = action.payload;
      });

    builder
      .addCase(fetchOrder.pending, (state) => { state.loading = true; })
      .addCase(fetchOrder.fulfilled, (state, action) => {
        state.loading = false; state.currentOrder = action.payload.order;
      })
      .addCase(fetchOrder.rejected, (state, action) => {
        state.loading = false; state.error = action.payload;
      });

    builder
      .addCase(createCheckoutSession.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(createCheckoutSession.fulfilled, (state, action) => {
        state.loading = false;
        state.checkoutSession = action.payload;
      })
      .addCase(createCheckoutSession.rejected, (state, action) => {
        state.loading = false; state.error = action.payload;
      });
  },
});

export const { clearOrderError, clearCurrentOrder, clearCheckoutSession } = orderSlice.actions;
export default orderSlice.reducer;
