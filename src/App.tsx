import { useMemo, useRef, useState } from "react"
import axios from "axios"
import { useQuery } from "@tanstack/react-query"
import { targetServer } from "./settings"
import { FileSidebar } from "@/components/app/FileSidebar"
import { SearchResultsPanel } from "@/components/app/SearchResultsPanel"
import { HitPreviewDialog } from "@/components/app/HitPreviewDialog"
import type { FileMeta, SearchHit } from "@/components/app/types"
import {
  FILES_META_QUERY_KEY,
  useFileUpload,
} from "@/components/app/hooks/useFileUpload"
import { useKeywordHits } from "@/components/app/hooks/useKeywordHits"

export function App() {
  const [selectedFileIds, setSelectedFileIds] = useState<string[]>([])
  const [hasCustomSelection, setHasCustomSelection] = useState(false)
  const [draftQuery, setDraftQuery] = useState("")
  const [appliedQuery, setAppliedQuery] = useState("")
  const [selectedHit, setSelectedHit] = useState<SearchHit | null>(null)

  const fileInputRef = useRef<HTMLInputElement>(null)
  const folderInputRef = useRef<HTMLInputElement>(null)
  const {
    handleUploadChange,
    isUploading,
    isUploadSuccess,
    isUploadError,
    uploadCompletedFiles,
    uploadProgressPercent,
    uploadTotalFiles,
  } = useFileUpload()

  const {
    data: metas,
    isLoading,
    isFetching,
  } = useQuery<FileMeta[]>({
    queryKey: FILES_META_QUERY_KEY,
    queryFn: async () =>
      axios
        .get(`http://${targetServer}/api/fuzz/file/names`)
        .then((resp) => resp.data),
  })

  const isLoadingMeta = isLoading || isFetching

  const files = useMemo(() => {
    return (metas ?? []).map((meta) => ({
      id: meta.path,
      name: meta.name,
    }))
  }, [metas])

  const effectiveSelectedFileIds = hasCustomSelection
    ? selectedFileIds
    : files.map((file) => file.id)

  const selectedFileNames = useMemo(() => {
    const selectedIds = new Set(effectiveSelectedFileIds)
    return new Set(
      files.filter((file) => selectedIds.has(file.id)).map((file) => file.name)
    )
  }, [effectiveSelectedFileIds, files])

  const selectedFilesForSearch = useMemo(
    () => Array.from(selectedFileNames),
    [selectedFileNames]
  )

  const { filteredHits, isFetchingHits, isHitsError } = useKeywordHits({
    appliedQuery,
    selectedFilesForSearch,
  })

  const toggleFile = (fileId: string, checked: boolean) => {
    setHasCustomSelection(true)
    setSelectedFileIds((prev) =>
      checked
        ? [...new Set([...prev, fileId])]
        : prev.filter((id) => id !== fileId)
    )
  }

  const selectAll = () => {
    setHasCustomSelection(true)
    setSelectedFileIds(files.map((f) => f.id))
  }

  const clearAll = () => {
    setHasCustomSelection(true)
    setSelectedFileIds([])
  }

  const runSearch = () => setAppliedQuery(draftQuery)

  return (
    <div className="h-svh overflow-hidden p-4 md:p-6">
      <div className="mx-auto flex h-full max-w-7xl gap-4">
        <FileSidebar
          files={files}
          effectiveSelectedFileIds={effectiveSelectedFileIds}
          filteredHits={filteredHits}
          isLoadingMeta={isLoadingMeta}
          draftQuery={draftQuery}
          fileInputRef={fileInputRef}
          folderInputRef={folderInputRef}
          onUploadChange={handleUploadChange}
          onDraftQueryChange={setDraftQuery}
          onRunSearch={runSearch}
          onToggleFile={toggleFile}
          onSelectAll={selectAll}
          onClearAll={clearAll}
          isUploading={isUploading}
          uploadCompletedFiles={uploadCompletedFiles}
          uploadTotalFiles={uploadTotalFiles}
          uploadProgressPercent={uploadProgressPercent}
          isUploadSuccess={isUploadSuccess}
          isUploadError={isUploadError}
        />

        <SearchResultsPanel
          filteredHits={filteredHits}
          isFetchingHits={isFetchingHits}
          isHitsError={isHitsError}
          appliedQuery={appliedQuery}
          onSelectHit={setSelectedHit}
        />
      </div>

      <HitPreviewDialog selectedHit={selectedHit} onClose={() => setSelectedHit(null)} />
    </div>
  )
}

export default App
