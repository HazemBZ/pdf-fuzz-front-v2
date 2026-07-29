import { FolderOpen, FileUp, Loader2, Trash2 } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import type { FileOption, SearchHit } from "@/components/app/types"
import type { RefObject } from "react"

type FileSidebarProps = {
  files: FileOption[]
  effectiveSelectedFileIds: string[]
  filteredHits: SearchHit[]
  isLoadingMeta: boolean
  draftQuery: string
  fileInputRef: RefObject<HTMLInputElement | null>
  folderInputRef: RefObject<HTMLInputElement | null>
  onUploadChange: (fileList: FileList | null) => void
  onDraftQueryChange: (value: string) => void
  onRunSearch: () => void
  onToggleFile: (fileId: string, checked: boolean) => void
  onSelectAll: () => void
  onClearAll: () => void
  isUploading: boolean
  uploadCompletedFiles: number
  uploadTotalFiles: number
  uploadProgressPercent: number
  isUploadSuccess: boolean
  isUploadError: boolean
  onDelete: () => void
  isDeleting: boolean
  deleteFeedback: string | null
}

export function FileSidebar({
  files,
  effectiveSelectedFileIds,
  filteredHits,
  isLoadingMeta,
  draftQuery,
  fileInputRef,
  folderInputRef,
  onUploadChange,
  onDraftQueryChange,
  onRunSearch,
  onToggleFile,
  onSelectAll,
  onClearAll,
  isUploading,
  uploadCompletedFiles,
  uploadTotalFiles,
  uploadProgressPercent,
  isUploadSuccess,
  isUploadError,
  onDelete,
  isDeleting,
  deleteFeedback,
}: FileSidebarProps) {
  const allSelected = effectiveSelectedFileIds.length === files.length

  return (
    <Card
      className="flex h-full w-full max-w-xs shrink-0 flex-col overflow-hidden"
      aria-busy={isLoadingMeta}
    >
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="text-base">Files</CardTitle>
          <div className="flex gap-1">
            <Button
              variant="ghost"
              size="icon"
              title="Upload PDF files"
              onClick={() => fileInputRef.current?.click()}
            >
              <FileUp className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              title="Upload folder"
              onClick={() => folderInputRef.current?.click()}
            >
              <FolderOpen className="h-4 w-4" />
            </Button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf"
              multiple
              className="hidden"
              onChange={(e) => {
                onUploadChange(e.target.files)
                e.currentTarget.value = ""
              }}
            />
            <input
              ref={folderInputRef}
              type="file"
              accept=".pdf"
              multiple
              className="hidden"
              // @ts-expect-error – webkitdirectory is not in React's types
              webkitdirectory=""
              onChange={(e) => {
                onUploadChange(e.target.files)
                e.currentTarget.value = ""
              }}
            />
          </div>
        </div>

        {isUploading ? (
          <div className="mt-2 text-xs text-muted-foreground">
            Uploading {uploadCompletedFiles}/{uploadTotalFiles} (
            {uploadProgressPercent}%)
          </div>
        ) : null}

        {isUploadSuccess && uploadTotalFiles > 0 ? (
          <div className="mt-2 text-xs text-emerald-600 dark:text-emerald-400">
            Finished uploading {uploadTotalFiles} file
            {uploadTotalFiles > 1 ? "s" : ""}.
          </div>
        ) : null}

        {isUploadError ? (
          <div className="mt-2 text-xs text-destructive">
            Upload failed. Please try again.
          </div>
        ) : null}

        <div className="mt-2 flex gap-2">
          <Button variant="secondary" size="sm" onClick={onSelectAll}>
            {allSelected ? "Unselect all" : "Select all"}
          </Button>
          <Button variant="outline" size="sm" onClick={onClearAll}>
            Clear
          </Button>
        </div>
        <Button
          className="mt-2 w-full"
          variant="destructive"
          size="sm"
          disabled={effectiveSelectedFileIds.length === 0 || isDeleting}
          onClick={onDelete}
        >
          <Trash2 className="h-4 w-4" />
          {allSelected ? "Delete all" : "Delete selected"} ({effectiveSelectedFileIds.length})
        </Button>
        {deleteFeedback ? (
          <div className="mt-2 text-xs text-destructive" role="alert">
            {deleteFeedback}
          </div>
        ) : null}
      </CardHeader>

      <CardContent className="flex min-h-0 flex-1 flex-col space-y-3">
        <div className="flex gap-2">
          <Input
            placeholder="Search results..."
            value={draftQuery}
            onChange={(e) => onDraftQueryChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.nativeEvent.isComposing) {
                onRunSearch()
              }
            }}
          />
          <Button onClick={onRunSearch}>Search</Button>
        </div>

        <Separator />

        <ScrollArea className="scrollbar scrollbar-thumb-rounded scrollbar-thumb-muted/70 scrollbar-track-transparent max-h-[69vh] flex-1 overflow-y-auto pr-3">
          <div className="space-y-2">
            {files.map((file) => {
              const checked = effectiveSelectedFileIds.includes(file.id)
              const count = filteredHits.filter(
                (hit) => hit.fileName === file.name
              ).length

              return (
                <label
                  key={file.id}
                  className="flex cursor-pointer items-start justify-between gap-2 rounded-md border p-2 hover:bg-muted/50"
                >
                  <div className="flex items-start gap-2">
                    <Checkbox
                      checked={checked}
                      onCheckedChange={(value) =>
                        onToggleFile(file.id, Boolean(value))
                      }
                    />
                    {file.status === "Processing" ? (
                      <Loader2
                        className="h-4 w-4 shrink-0 animate-spin text-indigo-600 dark:text-indigo-400"
                        aria-label="Processing"
                      />
                    ) : null}
                    <span className="text-sm break-all">{file.name}</span>
                  </div>
                  <Badge variant="secondary">{count}</Badge>
                </label>
              )
            })}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  )
}
