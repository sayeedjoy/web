import { useSyncExternalStore } from "react"

const subscribe = () => () => {}

/**
 * False during server render and hydration, true from the first client render
 * after it. For UI that depends on client-only state, such as the resolved
 * theme, so the server HTML and the first client render match.
 */
export function useIsMounted() {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  )
}
