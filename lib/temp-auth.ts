import type { Session, User } from "@supabase/supabase-js"

/**
 * Temporary auth bypass flag.
 * Set NEXT_PUBLIC_DISABLE_AUTH=false in .env.local to re-enable Supabase Auth.
 */
export const TEMP_AUTH_DISABLED = process.env.NEXT_PUBLIC_DISABLE_AUTH !== "false"

export const TEMP_AUTH_EVENT = "speakforge-temp-auth-change"

const ACTIVE_USER_KEY = "speakforge_temp_user"
const USERS_REGISTRY_KEY = "speakforge_temp_users"
const PROFILE_PREFIX = "speakforge_temp_profile_"

export interface TempProfile {
  name: string
  email: string
  phone: string
  location: string
  bio: string
}

export interface TempUserRecord {
  id: string
  email: string
  fullName: string
  phone?: string
  location?: string
  bio?: string
  createdAt: string
}

export const DEFAULT_TEMP_USER: TempUserRecord = {
  id: "temp_guest",
  email: "guest@speakforge.local",
  fullName: "Guest User",
  createdAt: new Date(2026, 0, 1).toISOString(),
}

function buildTempUserId(identifier: string): string {
  const normalized = identifier
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
  return normalized ? `temp_${normalized}` : "temp_guest"
}

function deriveNameFromIdentifier(identifier: string): string {
  const trimmed = identifier.trim()
  if (!trimmed) return "Guest User"
  const localPart = trimmed.includes("@") ? trimmed.split("@")[0] : trimmed
  const cleaned = localPart.replace(/[._-]+/g, " ").trim()
  if (!cleaned) return "Guest User"
  return cleaned
    .split(/\s+/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ")
}

function notifyTempAuthChanged(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(TEMP_AUTH_EVENT))
  }
}

function readRegistry(): Record<string, TempUserRecord> {
  if (typeof window === "undefined") return {}
  try {
    const raw = localStorage.getItem(USERS_REGISTRY_KEY)
    if (!raw) return {}
    const parsed: unknown = JSON.parse(raw)
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      return parsed as Record<string, TempUserRecord>
    }
  } catch {
    // ignore malformed storage
  }
  return {}
}

function writeRegistry(registry: Record<string, TempUserRecord>): void {
  if (typeof window === "undefined") return
  try {
    localStorage.setItem(USERS_REGISTRY_KEY, JSON.stringify(registry))
  } catch {
    // ignore storage quota errors
  }
}

export function getActiveTempUser(): TempUserRecord | null {
  if (typeof window === "undefined") return null
  try {
    const raw = localStorage.getItem(ACTIVE_USER_KEY)
    if (!raw) return null
    const parsed: unknown = JSON.parse(raw)
    if (
      parsed &&
      typeof parsed === "object" &&
      "id" in parsed &&
      "email" in parsed &&
      typeof (parsed as TempUserRecord).id === "string"
    ) {
      return parsed as TempUserRecord
    }
  } catch {
    // ignore malformed storage
  }
  return null
}

export function getActiveOrDefaultTempUser(): TempUserRecord {
  return getActiveTempUser() ?? DEFAULT_TEMP_USER
}

function setActiveTempUser(record: TempUserRecord): TempUserRecord {
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(ACTIVE_USER_KEY, JSON.stringify(record))
      const registry = readRegistry()
      registry[record.id] = record
      writeRegistry(registry)
    } catch {
      // ignore storage errors
    }
    notifyTempAuthChanged()
  }
  return record
}

/**
 * Signs in using any email/username string in temporary mode.
 * Reuses any previously saved details for that identifier if present.
 */
export function loginWithTempUser(
  identifier: string,
  preferredName?: string
): TempUserRecord {
  const cleanIdentifier = identifier.trim() || DEFAULT_TEMP_USER.email
  const id = buildTempUserId(cleanIdentifier)
  const registry = readRegistry()
  const existing = registry[id]

  if (existing) {
    const updated: TempUserRecord = {
      ...existing,
      email: cleanIdentifier,
      fullName: preferredName?.trim() || existing.fullName,
    }
    return setActiveTempUser(updated)
  }

  const record: TempUserRecord = {
    id,
    email: cleanIdentifier,
    fullName: preferredName?.trim() || deriveNameFromIdentifier(cleanIdentifier),
    createdAt: new Date().toISOString(),
  }

  saveTempProfile(id, {
    name: record.fullName,
    email: record.email,
    phone: "",
    location: "",
    bio: "",
  })

  return setActiveTempUser(record)
}

/**
 * Creates or updates a temporary user from signup details and logs them in immediately.
 */
export function signupWithTempUser(details: {
  fullName: string
  email: string
  phone?: string
  location?: string
  bio?: string
}): TempUserRecord {
  const cleanEmail = details.email.trim() || DEFAULT_TEMP_USER.email
  const cleanName = details.fullName.trim() || deriveNameFromIdentifier(cleanEmail)
  const id = buildTempUserId(cleanEmail)
  const existingProfile = getTempProfile(id, { name: cleanName, email: cleanEmail })

  const record: TempUserRecord = {
    id,
    email: cleanEmail,
    fullName: cleanName,
    phone: details.phone ?? existingProfile.phone,
    location: details.location ?? existingProfile.location,
    bio: details.bio ?? existingProfile.bio,
    createdAt: new Date().toISOString(),
  }

  saveTempProfile(id, {
    name: cleanName,
    email: cleanEmail,
    phone: record.phone ?? "",
    location: record.location ?? "",
    bio: record.bio ?? "",
  })

  return setActiveTempUser(record)
}

export function signOutTempUser(): void {
  if (typeof window !== "undefined") {
    try {
      localStorage.removeItem(ACTIVE_USER_KEY)
    } catch {
      // ignore
    }
    notifyTempAuthChanged()
  }
}

export function getTempProfile(
  userId: string,
  fallback?: { name?: string; email?: string }
): TempProfile {
  const defaultProfile: TempProfile = {
    name: fallback?.name ?? "",
    email: fallback?.email ?? "",
    phone: "",
    location: "",
    bio: "",
  }

  if (typeof window === "undefined" || !userId) {
    return defaultProfile
  }

  try {
    const raw = localStorage.getItem(PROFILE_PREFIX + userId)
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<TempProfile>
      return {
        name: parsed.name ?? defaultProfile.name,
        email: parsed.email ?? defaultProfile.email,
        phone: parsed.phone ?? "",
        location: parsed.location ?? "",
        bio: parsed.bio ?? "",
      }
    }
  } catch {
    // ignore malformed storage
  }

  const registry = readRegistry()
  const registered = registry[userId]
  if (registered) {
    return {
      name: registered.fullName || defaultProfile.name,
      email: registered.email || defaultProfile.email,
      phone: registered.phone ?? "",
      location: registered.location ?? "",
      bio: registered.bio ?? "",
    }
  }

  return defaultProfile
}

export function saveTempProfile(userId: string, profile: TempProfile): void {
  if (typeof window === "undefined" || !userId) return
  try {
    localStorage.setItem(PROFILE_PREFIX + userId, JSON.stringify(profile))

    const registry = readRegistry()
    const existing = registry[userId]
    const updatedRecord: TempUserRecord = {
      id: userId,
      email: profile.email || existing?.email || DEFAULT_TEMP_USER.email,
      fullName: profile.name || existing?.fullName || DEFAULT_TEMP_USER.fullName,
      phone: profile.phone,
      location: profile.location,
      bio: profile.bio,
      createdAt: existing?.createdAt ?? new Date().toISOString(),
    }
    registry[userId] = updatedRecord
    writeRegistry(registry)

    const active = getActiveTempUser()
    if (active?.id === userId) {
      localStorage.setItem(ACTIVE_USER_KEY, JSON.stringify(updatedRecord))
      notifyTempAuthChanged()
    }
  } catch {
    // ignore storage errors
  }
}

export function toSupabaseUser(record: TempUserRecord): User {
  return {
    id: record.id,
    app_metadata: { provider: "temp", providers: ["temp"] },
    user_metadata: {
      full_name: record.fullName,
      phone: record.phone ?? "",
      location: record.location ?? "",
      bio: record.bio ?? "",
    },
    aud: "authenticated",
    email: record.email,
    phone: record.phone ?? "",
    created_at: record.createdAt,
    updated_at: record.createdAt,
    role: "authenticated",
  }
}

export function toSupabaseSession(user: User): Session {
  return {
    access_token: "temp-access-token",
    refresh_token: "temp-refresh-token",
    expires_in: 3600,
    token_type: "bearer",
    user,
  }
}
