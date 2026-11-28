// The plugin's $.state contract: the Ghost Journal, mirrored to $.store so it
// outlives the session.
export type JournalPage = { first: number; times: number }

export type Journal = {
  pages: Record<string, JournalPage>
  lastNamed: string | null
}

declare module 'claude-code' {
  interface PluginState {
    'baredrop-themes': { journal: Shaped<Journal> }
  }
}
