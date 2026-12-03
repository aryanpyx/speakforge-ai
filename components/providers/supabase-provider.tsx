"use client"

import { createContext, useContext, useEffect, useState } from "react"
import type { Session, User } from "@supabase/supabase-js"
import { createClient } from "@/lib/supabase/client"
import {
  TEMP_AUTH_DISABLED,
  TEMP_AUTH_EVENT,
  getActiveOrDefaultTempUser,
  toSupabaseSession,
  toSupabaseUser,
} from "@/lib/temp-auth"

interface SupabaseContextType {
  user: User | null
  session: Session | null
  isLoading: boolean
}

const SupabaseContext = createContext<SupabaseContextType>({
  user: null,
  session: null,
  isLoading: true,
})

export function SupabaseProvider({ children }: { children: React.ReactNode }) {
  const [supabase] = useState(() => createClient())
  const [user, setUser] = useState<User | null>(null)
  const [session, setSession] = useState<Session | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (TEMP_AUTH_DISABLED) {
      const syncTempUser = () => {
        const tempRecord = getActiveOrDefaultTempUser()
        const tempUser = toSupabaseUser(tempRecord)
        const tempSession = toSupabaseSession(tempUser)
        setUser(tempUser)
        setSession(tempSession)
        setIsLoading(false)
      }

      syncTempUser()
      window.addEventListener(TEMP_AUTH_EVENT, syncTempUser)
      window.addEventListener("storage", syncTempUser)

      return () => {
        window.removeEventListener(TEMP_AUTH_EVENT, syncTempUser)
        window.removeEventListener("storage", syncTempUser)
      }
    }

    // Get the initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      setUser(session?.user ?? null)
      setIsLoading(false)
    })

    // Subscribe to auth state changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
      setUser(session?.user ?? null)
      setIsLoading(false)
    })

    return () => subscription.unsubscribe()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <SupabaseContext.Provider value={{ user, session, isLoading }}>
      {children}
    </SupabaseContext.Provider>
  )
}

export function useUser() {
  return useContext(SupabaseContext)
}
