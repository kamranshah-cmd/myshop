export interface ShopUser {
  id: string;
  username: string;
  password: string;
  displayName: string;
}

export interface Session {
  userId: string;
  username: string;
  displayName: string;
}

const USERS_KEY = "myshop-users-v1";
export const SESSION_KEY = "myshop-session-v1";

export const DEFAULT_USERNAME = "admin";
export const DEFAULT_PASSWORD = "1234";

function defaultUsers(): ShopUser[] {
  return [
    {
      id: "user-admin",
      username: DEFAULT_USERNAME,
      password: DEFAULT_PASSWORD,
      displayName: "Dukaan Admin",
    },
  ];
}

export function loadUsers(): ShopUser[] {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as ShopUser[];
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    /* ignore */
  }
  const users = defaultUsers();
  saveUsers(users);
  return users;
}

export function saveUsers(users: ShopUser[]): void {
  try {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  } catch {
    /* ignore */
  }
}

export function findUser(username: string, password: string): ShopUser | null {
  const u = username.trim().toLowerCase();
  return loadUsers().find((x) => x.username.toLowerCase() === u && x.password === password) ?? null;
}

export function usernameTaken(username: string): boolean {
  const u = username.trim().toLowerCase();
  return loadUsers().some((x) => x.username.toLowerCase() === u);
}

export function createUser(displayName: string, username: string, password: string): ShopUser {
  const user: ShopUser = {
    id: `user-${Date.now().toString(36)}`,
    username: username.trim(),
    password,
    displayName: displayName.trim() || username.trim(),
  };
  saveUsers([...loadUsers(), user]);
  return user;
}

export function loadSession(): Session | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Session;
    if (parsed && parsed.userId && parsed.username) return parsed;
  } catch {
    /* ignore */
  }
  return null;
}

export function saveSession(user: ShopUser): Session {
  const session: Session = {
    userId: user.id,
    username: user.username,
    displayName: user.displayName,
  };
  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } catch {
    /* ignore */
  }
  return session;
}

export function clearSession(): void {
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch {
    /* ignore */
  }
}
