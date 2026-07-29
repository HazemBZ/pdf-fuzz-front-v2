import { useEffect, useMemo, useRef, useState } from "react"
import axios from "axios"
import { useQuery } from "@tanstack/react-query"
import { apiBase } from "./settings"
import { FileSidebar } from "@/components/app/FileSidebar"
import { SearchResultsPanel } from "@/components/app/SearchResultsPanel"
import { HitPreviewDialog } from "@/components/app/HitPreviewDialog"
import type { FileMeta, SearchHit } from "@/components/app/types"
import {
  FILES_META_QUERY_KEY,
  useFileUpload,
} from "@/components/app/hooks/useFileUpload"
import { useKeywordHits } from "@/components/app/hooks/useKeywordHits"
import { useDeleteFiles } from "@/components/app/hooks/useDeleteFiles"
import { useFileStore } from "@/stores/fileStore"
import { ModeToggle } from "@/components/ui/mode-toggle"
import { ConfirmDeleteDialog } from "@/components/app/ConfirmDeleteDialog"

export function App() {
  const [selectedFileIds, setSelectedFileIds] = useState<string[]>([])
  const [hasCustomSelection, setHasCustomSelection] = useState(false)
  const [draftQuery, setDraftQuery] = useState("")
  const [appliedQuery, setAppliedQuery] = useState("")
  const [selectedHit, setSelectedHit] = useState<SearchHit | null>(null)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [deleteFeedback, setDeleteFeedback] = useState<string | null>(null)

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
  const { deleteFiles, isDeleting, isDeleteError } = useDeleteFiles()

  const {
    data: metas,
    isLoading,
    isFetching,
  } = useQuery<FileMeta[]>({
    queryKey: FILES_META_QUERY_KEY,
    queryFn: async () =>
      axios
        .get(`${apiBase}/api/fuzz/file/names`)
        .then((resp) => resp.data),
    refetchInterval: 2000,
    refetchIntervalInBackground: true,
  })

  const isLoadingMeta = isLoading || isFetching

  const setStoreFiles = useFileStore(
    (s: { setFiles: (files: FileMeta[]) => void }) => s.setFiles
  )

  useEffect(() => {
    if (metas) setStoreFiles(metas)
  }, [metas, setStoreFiles])

  const files = (metas ?? []).map((meta) => ({
    id: meta.id,
    name: meta.name,
    status: meta.status,
  }))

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

  const filteredHitsBySelection = useMemo(() => {
    const selected = selectedFileNames
    return filteredHits.filter((hit) => selected.has(hit.fileName))
  }, [filteredHits, selectedFileNames])

  const toggleFile = (fileId: string, checked: boolean) => {
    setHasCustomSelection(true)
    setSelectedFileIds((prev) => {
      // If the user hasn't made a custom selection yet, the effective
      // selection was "all files". Use the full files list as the
      // baseline when transitioning to a custom selection so that
      // toggling a single checkbox behaves as expected.
      const baseline = prev.length > 0 ? prev : files.map((f) => f.id)

      if (checked) {
        return [...new Set([...baseline, fileId])]
      }

      return baseline.filter((id) => id !== fileId)
    })
  }

  const selectAll = () => {
    // Toggle: if all files are currently selected -> clear selection,
    // otherwise select all files.
    if (effectiveSelectedFileIds.length === files.length) {
      setHasCustomSelection(true)
      setSelectedFileIds([])
      return
    }

    setHasCustomSelection(true)
    setSelectedFileIds(files.map((f) => f.id))
  }

  const clearAll = () => {
    setHasCustomSelection(true)
    setSelectedFileIds([])
  }

  const requestDelete = () => {
    setDeleteFeedback(null)
    setIsDeleteDialogOpen(true)
  }

  const confirmDelete = () => {
    deleteFiles(effectiveSelectedFileIds, (response) => {
      if (response.results.length === 0) {
        setDeleteFeedback("No files were deleted. Please try again.")
        return
      }

      const incompleteResults = response.results.filter(
        (result) => result.status === "conflict" || result.status === "error"
      )

      if (incompleteResults.length > 0) {
        setDeleteFeedback(
          incompleteResults
            .map((result) => result.error ?? `${result.upload_id} could not be deleted.`)
            .join(" ")
        )
        return
      }

      setSelectedFileIds([])
      setHasCustomSelection(false)
      setDeleteFeedback(null)
      setIsDeleteDialogOpen(false)
    })
  }

  const runSearch = () => setAppliedQuery(draftQuery)

  return (
    <div className="h-svh overflow-hidden p-4 md:p-6">
      <div className="flex justify-end"><ModeToggle/></div>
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
          onDelete={requestDelete}
          isDeleting={isDeleting}
          deleteFeedback={
            isDeleteError ? "Delete request failed. Please try again." : deleteFeedback
          }
        />

        <SearchResultsPanel
          filteredHits={filteredHitsBySelection}
          isFetchingHits={isFetchingHits}
          isHitsError={isHitsError}
          appliedQuery={appliedQuery}
          onSelectHit={setSelectedHit}
        />
      </div>

      <HitPreviewDialog
        selectedHit={selectedHit}
        onClose={() => setSelectedHit(null)}
      />
      <ConfirmDeleteDialog
        open={isDeleteDialogOpen}
        fileCount={effectiveSelectedFileIds.length}
        isDeleting={isDeleting}
        onOpenChange={setIsDeleteDialogOpen}
        onConfirm={confirmDelete}
      />
    </div>
  )
}

export default App
