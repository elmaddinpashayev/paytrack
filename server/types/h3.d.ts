import type { SessionContext } from '../utils/session'

declare module 'h3' {
  interface H3EventContext {
    auth: SessionContext | null
  }
}

export {}
