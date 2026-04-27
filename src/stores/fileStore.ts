import { create } from "zustand"
import axios from "axios"
import { targetServer } from "@/settings"
import type { FileMeta } from "@/components/app/types"




type FileStore = {
  files: Map<string, FileMeta>
  isLoading: boolean
  error: string | null
  fetchFiles: () => Promise<void>
  setFiles: (files: FileMeta[]) => void
  updateFileStatus: (path: string, status: FileMeta["status"]) => void
  clear: () => void
}

export const useFileStore = create<FileStore>((set) => ({
  files: new Map<string, FileMeta>(),
  isLoading: false,
  error: null,
  fetchFiles: async () => {
    set({ isLoading: true, error: null })
    try {
      const resp = await axios.get<FileMeta[]>(
        `http://${targetServer}/api/fuzz/file/names`
      )
      const map = new Map<string, FileMeta>(
        resp.data.map((f) => [f.id, f])
      )
      set({ files: map, isLoading: false })
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err)
      set({ error: message || "Failed to fetch", isLoading: false })
    }
  },
  setFiles: (files) =>
    set({ files: new Map(files.map((f) => [f.id, f])) }),
  updateFileStatus: (path, status) =>
    set((state) => {
      const m = new Map(state.files)
      const file = m.get(path)
      if (file) m.set(path, { ...file, status })
      return { files: m }
    }),
  clear: () => set({ files: new Map<string, FileMeta>(), error: null }),
}))

export default useFileStore
