import { axiosClient } from "@/services/axiosClient";
import type { LoginCredentials, LoginResponse, User } from "@/types/auth.types";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { AxiosError } from "axios";

export interface AuthState {
  user: User | null;
  access_token: string | null;
  refresh_token: string | null;
  isAuthenticated: boolean;
  error: string | null;
  isInitialLoading: boolean;
  isInitialized: boolean;
  roles: string[];
  groups: string[];
}

const initialState: AuthState = {
  user: null,
  access_token: null,
  refresh_token: null,
  isAuthenticated: false,
  error: null,
  isInitialLoading: true,
  isInitialized: false,
  roles: [],
  groups: [],
};

// Helper to map backend RoleName to frontend ROLE_ format
const mapRoles = (roleName: string): string[] => {
  if (!roleName) return [];
  // Example: "Administrator" -> "ROLE_ADMINISTRATOR"
  return [`ROLE_${roleName.toUpperCase()}`];
};

export const loginWithCredentials = createAsyncThunk(
  "auth/login",
  async (payload: LoginCredentials, thunkAPI) => {
    try {
      const res = await axiosClient.post<LoginResponse[]>("/Login", {
        deviceID: payload.deviceID,
        username: payload.username,
        password: payload.password,
      });

      // API returns an array, take the first item
      const data = Array.isArray(res.data) ? res.data[0] : res.data;

      const user: User = {
        loginID: data.LoginID,
        userName: data.UserName,
        userEmail: data.userEmail ?? "",
        entityID: data.EntityID?.toString(),
        consumerNumber: data.consumer_number ?? "",
        RoleName: data.RoleName,
        RoleID: data.RoleID?.toString(),
        HierarchyID: data.HirerachyID?.toString(),
        HierarchyName: data.Hierarchy_Name ?? "",
        OfficeID: data.OfficeID?.toString() || "",
        OfficeName: data.Office_Name ?? "",
        HLSID: data.HLSID ?? "",
        HESID: data.HESID ?? "",
        postpasswordchange: data.postpasswordchange,
        character_threshold: data.character_threshold,
        accessToken: data.accessToken,
        refreshToken: data.refreshToken,
      };

      // Store tokens in localStorage
      localStorage.setItem("access_token", data.accessToken);
      localStorage.setItem("refresh_token", data.refreshToken);
      localStorage.setItem(
        "user",
        JSON.stringify(user),
      );

      return {
        user,
        access_token: data.accessToken,
        refresh_token: data.refreshToken,
      };
    } catch (err) {
      console.error("Login error:", err);
      if (err instanceof AxiosError) {
        // Custom error for 400 as per user request
        if (err.response?.status === 400) {
          return thunkAPI.rejectWithValue("Wrong ID and password");
        }

        const msg =
          err.response?.data?.error_description ||
          err.response?.data?.error ||
          err.response?.data?.message ||
          err.message ||
          "Login failed";
        return thunkAPI.rejectWithValue(msg);
      }
      return thunkAPI.rejectWithValue("An unexpected error occurred");
    }
  },
);

export const checkAuthStatus = createAsyncThunk(
  "auth/checkStatus",
  async (_, thunkAPI) => {
    try {
      // Check if tokens exist in localStorage
      const access_token = localStorage.getItem("access_token");
      const refresh_token = localStorage.getItem("refresh_token");
      const userStr = localStorage.getItem("user");

      if (!access_token) {
        return thunkAPI.rejectWithValue("Not authenticated");
      }

      let user: User | null = null;
      if (userStr) {
        try {
          user = JSON.parse(userStr);
        } catch (e) {
          console.error("Failed to parse user from localStorage");
        }
      }

      return {
        access_token,
        refresh_token,
        user,
      };
    } catch (err) {
      return thunkAPI.rejectWithValue("Not authenticated");
    }
  },
);

export const refreshAccessToken = createAsyncThunk(
  "auth/refresh",
  async (_, thunkAPI) => {
    try {
      const res = await axiosClient.post("/refresh");
      const data = res.data;

      // Update tokens in localStorage
      if (data.accessToken) {
        localStorage.setItem("access_token", data.accessToken);
      }
      if (data.refreshToken) {
        localStorage.setItem("refresh_token", data.refreshToken);
      }

      return data;
    } catch (err) {
      return thunkAPI.rejectWithValue("Token refresh failed");
    }
  },
);

export const logoutUser = createAsyncThunk(
  "auth/logout",
  async (username: string | undefined | null, _thunkAPI) => {
    try {
      if (username) {
        await axiosClient.post("/Logout", { username });
      }

      // Clear tokens from localStorage
      localStorage.removeItem("access_token");
      localStorage.removeItem("refresh_token");

      return true;
    } catch (err) {
      console.error("Logout error:", err);
      // Even if the API call fails, clear local storage
      localStorage.removeItem("access_token");
      localStorage.removeItem("refresh_token");
      return true;
    }
  },
);

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    logout(state) {
      state.user = null;
      state.access_token = null;
      state.refresh_token = null;
      state.isAuthenticated = false;
      state.error = null;

      // Clear tokens from localStorage
      localStorage.removeItem("access_token");
      localStorage.removeItem("refresh_token");
      localStorage.removeItem("user");
    },
  },
  extraReducers: (builder) => {
    builder.addCase(loginWithCredentials.fulfilled, (state, action) => {
      state.user = action.payload.user;
      state.access_token = action.payload.access_token;
      state.refresh_token = action.payload.refresh_token;
      state.isAuthenticated = true;
      state.error = null;
      // Map roles
      if (action.payload.user?.RoleName) {
        state.roles = mapRoles(action.payload.user.RoleName);
      }
      state.groups = [];

      // Play beep sound on successful login
      try {
        const audio = new Audio('/ringtone.mp3');
        audio.volume = 0.5;
        audio.play().catch(err => console.log('Audio playback failed:', err));
      } catch (err) {
        console.log('Failed to play login sound:', err);
      }
    });

    builder.addCase(loginWithCredentials.rejected, (state, action) => {
      state.error = action.payload as string;
      state.isAuthenticated = false;
    });

    builder.addCase(loginWithCredentials.pending, (state) => {
      state.error = null;
    });

    builder.addCase(logoutUser.fulfilled, (state) => {
      state.user = null;
      state.access_token = null;
      state.refresh_token = null;
      state.isAuthenticated = false;
      state.error = null;
    });

    builder.addCase(refreshAccessToken.fulfilled, (state, action) => {
      if (action.payload.accessToken) {
        state.access_token = action.payload.accessToken;
      }
      if (action.payload.refreshToken) {
        state.refresh_token = action.payload.refreshToken;
      }
      state.isAuthenticated = true;
    });

    builder.addCase(checkAuthStatus.pending, (state) => {
      state.isInitialLoading = true;
    });

    builder.addCase(checkAuthStatus.fulfilled, (state, action) => {
      state.access_token = action.payload.access_token;
      state.refresh_token = action.payload.refresh_token;
      state.user = action.payload.user || null;
      // Restore roles from user object if available
      if (state.user?.RoleName) {
        state.roles = mapRoles(state.user.RoleName);
      }
      state.isAuthenticated = true;
      state.isInitialLoading = false;
      state.isInitialized = true;
    });

    builder.addCase(checkAuthStatus.rejected, (state) => {
      state.isAuthenticated = false;
      state.isInitialLoading = false;
      state.isInitialized = true;
    });
  },
});

export const { logout } = authSlice.actions;
export default authSlice.reducer;
