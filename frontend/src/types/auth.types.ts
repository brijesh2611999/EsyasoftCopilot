export interface User {
  loginID: string;
  userName: string;
  userEmail: string;
  entityID: string;
  consumerNumber: string;
  RoleName: string;
  RoleID: string;
  HierarchyID: string;
  HierarchyName: string;
  OfficeID: string;
  OfficeName: string;
  HLSID: string;
  HESID: string;
  postpasswordchange: boolean;
  character_threshold: number | null;
  accessToken: string;
  refreshToken: string;
}

export interface LoginCredentials {
  deviceID: string;
  username: string;
  password: string;
}

export interface AuthTokens {
  access_token: string;
  refresh_token: string;
  expires_in: number;
  refresh_expires_in?: number;
}

export interface LoginResponse {
  Status: boolean;
  LoginRefID: number;
  LoginID: string;
  UserID: number;
  userEmail: string;
  UserName: string;
  consumer_number: string;
  Office_Name: string;
  Hierarchy_Name: string;
  HESID: string;
  HLSID: string;
  EntityID: number;
  EntityName: string;
  RoleID: number;
  RoleName: string;
  OfficeID: string;
  HirerachyID: number;
  postpasswordchange: boolean;
  character_threshold: number | null;
  GSecretKey_tblrefid: null;
  IsAuthActive: boolean;
  accessToken: string;
  refreshToken: string;
  expiresIn: string;
}

export interface LogoutRequest {
  username: string;
}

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
