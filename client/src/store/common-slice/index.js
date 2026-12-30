import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";

const initialState = {
  isLoading: false,
  isAdding: false,
  featureImageList: [],
  error: null,
};

// GET ALL FEATURE IMAGES
export const getFeatureImages = createAsyncThunk(
  "common/getFeatureImages",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get(
        "http://localhost:5000/api/common/feature/get",
      );

      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch feature images!",
      );
    }
  },
);

// ADD FEATURE IMAGE
export const addFeatureImage = createAsyncThunk(
  "common/addFeatureImage",
  async (image, { rejectWithValue }) => {
    try {
      const response = await axios.post(
        "http://localhost:5000/api/common/feature/add",
        { image },
      );

      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to add feature image!",
      );
    }
  },
);

const commonSlice = createSlice({
  name: "commonSlice",
  initialState,
  reducers: {},

  extraReducers: (builder) => {
    builder
      // GET FEATURE IMAGES
      .addCase(getFeatureImages.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(getFeatureImages.fulfilled, (state, action) => {
        state.isLoading = false;
        state.featureImageList = action.payload.data;
      })
      .addCase(getFeatureImages.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })

      // ADD FEATURE IMAGE
      .addCase(addFeatureImage.pending, (state) => {
        state.isAdding = true;
        state.error = null;
      })
      .addCase(addFeatureImage.fulfilled, (state) => {
        state.isAdding = false;
      })
      .addCase(addFeatureImage.rejected, (state, action) => {
        state.isAdding = false;
        state.error = action.payload;
      });
  },
});

export default commonSlice.reducer;
