import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const initialState = {
  leaves: [],
  balance: null, // Will store { sickLeave: 10, casualLeave: 5... }
  isError: false,
  isSuccess: false,
  isLoading: false,
  message: '',
};

// Helper to get token
const getConfig = (thunkAPI) => {
    const token = thunkAPI.getState().auth.user.token;
    return { headers: { Authorization: `Bearer ${token}` } };
};

// Create new leave request
export const createLeave = createAsyncThunk('leaves/create', async (leaveData, thunkAPI) => {
  try {
    const config = getConfig(thunkAPI);
    const response = await axios.post('/api/leaves', leaveData, config);
    return response.data;
  } catch (error) {
    const message = error.response?.data?.message || error.message;
    return thunkAPI.rejectWithValue(message);
  }
});

// Get user leaves
export const getMyLeaves = createAsyncThunk('leaves/getMy', async (_, thunkAPI) => {
  try {
    const config = getConfig(thunkAPI);
    const response = await axios.get('/api/leaves/my-requests', config);
    return response.data;
  } catch (error) {
    return thunkAPI.rejectWithValue(error.response?.data?.message);
  }
});

// NEW: Get User Balance (Fixes the bug)
export const getUserBalance = createAsyncThunk('leaves/getBalance', async (_, thunkAPI) => {
  try {
    const config = getConfig(thunkAPI);
    const response = await axios.get('/api/leaves/balance', config);
    return response.data;
  } catch (error) {
    return thunkAPI.rejectWithValue(error.response?.data?.message);
  }
});

// Get all leaves (Manager)
export const getAllLeaves = createAsyncThunk('leaves/getAll', async (_, thunkAPI) => {
  try {
    const config = getConfig(thunkAPI);
    const response = await axios.get('/api/leaves/all', config);
    return response.data;
  } catch (error) {
    return thunkAPI.rejectWithValue(error.response?.data?.message);
  }
});

// Update leave status (Manager)
export const updateLeaveStatus = createAsyncThunk('leaves/updateStatus', async ({ id, status }, thunkAPI) => {
    try {
      const config = getConfig(thunkAPI);
      const response = await axios.put(`/api/leaves/${id}/status`, { status }, config);
      return response.data;
    } catch (error) {
      return thunkAPI.rejectWithValue(error.response?.data?.message);
    }
  });

export const leaveSlice = createSlice({
  name: 'leave',
  initialState,
  reducers: {
    reset: (state) => initialState,
  },
  extraReducers: (builder) => {
    builder
      .addCase(createLeave.pending, (state) => { state.isLoading = true; })
      .addCase(createLeave.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isSuccess = true;
        state.leaves.push(action.payload);
      })
      .addCase(createLeave.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      })
      .addCase(getMyLeaves.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isSuccess = true;
        state.leaves = action.payload;
      })
      .addCase(getAllLeaves.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isSuccess = true;
        state.leaves = action.payload;
      })
      .addCase(updateLeaveStatus.fulfilled, (state, action) => {
          state.isLoading = false;
          state.isSuccess = true;
          state.leaves = state.leaves.map((leave) => 
            leave._id === action.payload._id ? action.payload : leave
          );
      })
      // Handle the new Balance Fetch
      .addCase(getUserBalance.fulfilled, (state, action) => {
        state.balance = action.payload;
      });
  },
});

export const { reset } = leaveSlice.actions;
export default leaveSlice.reducer;