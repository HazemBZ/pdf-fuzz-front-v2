import { useMemo, useRef, useState } from "react"
import { FolderOpen, FileUp } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import axios from "axios"
import { useQuery } from "@tanstack/react-query"
import { targetServer } from "./settings"

type SearchHit = {
  id: string
  fileId: string
  fileName: string
  label: string
  url: string
}

type KeywordHitResponse = {
  file: string
  matchedFiles: string[]
  matchedImages?: string[]
  keyword: string
}

type FileEntry = { id: string; name: string }
type FileMeta = { name: string; path: string }

export function App() {
  const [uploadedFiles, setUploadedFiles] = useState<FileEntry[]>([])
  const [selectedFileIds, setSelectedFileIds] = useState<string[]>([])
  const [hasCustomSelection, setHasCustomSelection] = useState(false)
  const [draftQuery, setDraftQuery] = useState("")
  const [appliedQuery, setAppliedQuery] = useState("")
  const [selectedHit, setSelectedHit] = useState<SearchHit | null>(null)

  const fileInputRef = useRef<HTMLInputElement>(null)
  const folderInputRef = useRef<HTMLInputElement>(null)

  const {
    data: metas,
    isLoading,
    isFetching,
  } = useQuery<FileMeta[]>({
    queryKey: ["get-files-meta"],
    queryFn: async () =>
      axios
        .get(`http://${targetServer}/api/fuzz/file/names`)
        .then((resp) => resp.data),
  })

  const isLoadingMeta = isLoading || isFetching

  const files = useMemo(() => {
    const metaFiles: FileEntry[] = (metas ?? []).map((meta) => ({
      id: meta.path,
      name: meta.name,
    }))

    const seenIds = new Set(metaFiles.map((file) => file.id))
    const uniqueUploaded = uploadedFiles.filter((file) => !seenIds.has(file.id))

    return [...metaFiles, ...uniqueUploaded]
  }, [metas, uploadedFiles])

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

  const addFiles = (fileList: FileList | null) => {
    if (!fileList) return
    const newEntries: FileEntry[] = Array.from(fileList)
      .filter((f) => f.name.endsWith(".pdf"))
      .map((f) => ({ id: `uploaded-${crypto.randomUUID()}`, name: f.name }))
    if (newEntries.length === 0) return
    setUploadedFiles((prev) => {
      const existingNames = new Set(files.map((e) => e.name))
      const unique = newEntries.filter((e) => !existingNames.has(e.name))
      return [...prev, ...unique]
    })
    setSelectedFileIds((prev) => [...prev, ...newEntries.map((e) => e.id)])
    setHasCustomSelection(true)
  }

  const {
    data: keywordHitsResponse,
    isFetching: isFetchingHits,
    isError: isHitsError,
  } = useQuery<KeywordHitResponse[]>({
    queryKey: ["keyword-hits", appliedQuery, selectedFilesForSearch],
    enabled:
      appliedQuery.trim().length > 0 && selectedFilesForSearch.length > 0,
    queryFn: async () => {
      const searchWord = appliedQuery.trim()
      const response = await axios.post(
        `http://${targetServer}/api/fuzz/image/by/keyword`,
        { files: selectedFilesForSearch, keyword: searchWord }
      )
      return response.data
    },
  })

  const filteredHits = useMemo<SearchHit[]>(() => {
    const rows = keywordHitsResponse ?? []
    return rows.flatMap((row, rowIndex) =>
      (row.matchedFiles ?? row.matchedImages ?? []).map((imageName, imageIndex) => ({
        id: `${row.file}-${row.keyword}-${rowIndex}-${imageIndex}`,
        fileId: row.file,
        fileName: row.file,
        label: row.keyword,
        url: `http://${targetServer}/api/fuzz/image/path/${encodeURIComponent(imageName)}`,
      }))
    )
  }, [keywordHitsResponse])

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
        <Card className="flex h-full w-full max-w-xs shrink-0 flex-col overflow-hidden">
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
                  onChange={(e) => addFiles(e.target.files)}
                />
                <input
                  ref={folderInputRef}
                  type="file"
                  accept=".pdf"
                  multiple
                  className="hidden"
                  // @ts-expect-error – webkitdirectory is not in React's types
                  webkitdirectory=""
                  onChange={(e) => addFiles(e.target.files)}
                />
              </div>
            </div>
            <div className="mt-2 flex gap-2">
              <Button variant="secondary" size="sm" onClick={selectAll}>
                Select all
              </Button>
              <Button variant="outline" size="sm" onClick={clearAll}>
                Clear
              </Button>
            </div>
          </CardHeader>

          <CardContent className="flex min-h-0 flex-1 flex-col space-y-3">
            <div className="flex gap-2">
              <Input
                placeholder="Search results..."
                value={draftQuery}
                onChange={(e) => setDraftQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.nativeEvent.isComposing) {
                    runSearch()
                  }
                }}
              />
              <Button onClick={runSearch}>Search</Button>
            </div>
            <Separator />
            <ScrollArea className="flex-1 pr-3 max-h-[60vh] overflow-y-auto scrollbar scrollbar-thumb-rounded scrollbar-thumb-muted/70 scrollbar-track-transparent">
              {isLoadingMeta ? (
                <div className="text-sm text-muted-foreground">Loading files...</div>
              ) : null}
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
                          onCheckedChange={(v) =>
                            toggleFile(file.id, Boolean(v))
                          }
                        />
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

        <Card className="flex h-full min-w-0 flex-1 flex-col overflow-hidden">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="text-base">Search Results</CardTitle>
              <Badge>{filteredHits.length} matches</Badge>
            </div>
          </CardHeader>

          <CardContent className="flex min-h-0 flex-1 flex-col p-0">
            <ScrollArea className="h-full px-6 py-4">
              {isFetchingHits ? (
                <div className="mb-4 rounded-md border p-3 text-sm text-muted-foreground">
                  Searching...
                </div>
              ) : null}
              {isHitsError ? (
                <div className="mb-4 rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
                  Search request failed. Please try again.
                </div>
              ) : null}
              {filteredHits.length === 0 ? (
                <div className="rounded-md border border-dashed p-8 text-center text-sm text-muted-foreground">
                  {appliedQuery.trim().length === 0
                    ? "Enter a keyword and run search."
                    : "No matches for selected files/query."}
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {filteredHits.map((hit) => (
                    <Card
                      key={hit.id}
                      className="cursor-pointer overflow-hidden transition-shadow hover:shadow-md"
                      onClick={() => setSelectedHit(hit)}
                    >
                      <img
                        src={hit.url}
                        alt={hit.label}
                        className="h-44 w-full object-cover"
                        loading="lazy"
                      />
                      <CardFooter className="flex-col items-start gap-1 p-3">
                        <p className="line-clamp-1 text-sm font-medium">
                          {hit.label}
                        </p>
                        <p className="line-clamp-1 text-xs text-muted-foreground">
                          {hit.fileName}
                        </p>
                      </CardFooter>
                    </Card>
                  ))}
                </div>
              )}
            </ScrollArea>
          </CardContent>
        </Card>
      </div>

      <Dialog open={!!selectedHit} onOpenChange={(open) => !open && setSelectedHit(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="break-all">{selectedHit?.fileName}</DialogTitle>
          </DialogHeader>
          {selectedHit && (
            <div className="overflow-hidden rounded-md border">
              <img
                src={selectedHit.url}
                alt={selectedHit.label}
                className="w-full object-contain"
              />
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default App
