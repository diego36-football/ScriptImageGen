import { useQuery } from "@tanstack/react-query";

interface AuthUser {
  id: string;
  email: string | null;
  firstName: string | null;
  lastName: string | null;
  profileImageUrl: string | null;
  hasApiKey: boolean;
  username?: string;
}

async function fetchUser(): Promise<AuthUser | null> {
  const response = await fetch("/api/auth/user", {
    credentials: "include",
  });
  
  if (response.status === 401) {
    return null;
  }
  
  if (!response.ok) {
    throw new Error("Failed to fetch user");
  }
  
  return response.json();
}

export function useAuth() {
  const { data: user, isLoading, error } = useQuery<AuthUser | null>({
    queryKey: ["/api/auth/user"],
    queryFn: fetchUser,
    retry: false,
    staleTime: 1000 * 60 * 5,
  });

  const logout = () => {
    window.location.href = "/api/logout";
  };

  const displayUser = user ? {
    ...user,
    username: user.firstName || user.email?.split("@")[0] || "사용자",
  } : undefined;

  return {
    user: displayUser,
    isLoading,
    isAuthenticated: !!user,
    hasApiKey: user?.hasApiKey ?? false,
    logout,
    error,
  };
}
