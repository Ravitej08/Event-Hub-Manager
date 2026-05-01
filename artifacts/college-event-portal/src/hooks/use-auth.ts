import { create } from "zustand";
import { LoginResponseUser, LoginRequestRole } from "@workspace/api-client-react";

interface AuthState {
  user: LoginResponseUser | null;
  role: LoginRequestRole | null;
  setAuth: (user: LoginResponseUser, role: LoginRequestRole) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  role: null,
  setAuth: (user, role) => set({ user, role }),
  logout: () => set({ user: null, role: null }),
}));
