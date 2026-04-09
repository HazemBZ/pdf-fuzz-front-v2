import { useMemo, useRef, useState } from "react"
import { FolderOpen, FileUp } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"

type SearchHit = {
  id: string
  fileId: string
  fileName: string
  label: string
  url: string
}

const FILES = [
  { id: "f-001", name: "invoice-2024.pdf" },
  { id: "f-002", name: "contract-alpha.pdf" },
  { id: "f-003", name: "manual-v2.pdf" },
  { id: "f-004", name: "research-notes.pdf" },
]

const HITS: SearchHit[] = [
  { id: "h-001", fileId: "f-001", fileName: "invoice-2024.pdf", label: "Total amount section", url: "https://picsum.photos/seed/invoice-total/600/400" },
  { id: "h-002", fileId: "f-001", fileName: "invoice-2024.pdf", label: "Tax breakdown", url: "https://picsum.photos/seed/invoice-tax/600/400" },
  { id: "h-003", fileId: "f-002", fileName: "contract-alpha.pdf", label: "Signature page", url: "https://picsum.photos/seed/contract-sign/600/400" },
  { id: "h-004", fileId: "f-002", fileName: "contract-alpha.pdf", label: "Payment terms", url: "https://picsum.photos/seed/contract-terms/600/400" },
  { id: "h-005", fileId: "f-003", fileName: "manual-v2.pdf", label: "Setup diagram", url: "https://picsum.photos/seed/manual-setup/600/400" },
  { id: "h-006", fileId: "f-003", fileName: "manual-v2.pdf", label: "Troubleshooting table", url: "https://picsum.photos/seed/manual-troubleshoot/600/400" },
  { id: "h-007", fileId: "f-004", fileName: "research-notes.pdf", label: "Experiment photo", url: "https://picsum.photos/seed/research-photo/600/400" },
]

type FileEntry = { id: string; name: string }

export function App() {
  const [files, setFiles] = useState<FileEntry[]>(FILES)
  const [selectedFileIds, setSelectedFileIds] = useState<string[]>(FILES.map((f) => f.id))
  const [draftQuery, setDraftQuery] = useState("")
  const [appliedQuery, setAppliedQuery] = useState("")

  const fileInputRef = useRef<HTMLInputElement>(null)
  const folderInputRef = useRef<HTMLInputElement>(null)

  const addFiles = (fileList: FileList | null) => {
    if (!fileList) return
    const newEntries: FileEntry[] = Array.from(fileList)
      .filter((f) => f.name.endsWith(".pdf"))
      .map((f) => ({ id: `uploaded-${crypto.randomUUID()}`, name: f.name }))
    if (newEntries.length === 0) return
    setFiles((prev) => {
      const existingNames = new Set(prev.map((e) => e.name))
      const unique = newEntries.filter((e) => !existingNames.has(e.name))
      return [...prev, ...unique]
    })
    setSelectedFileIds((prev) => [...prev, ...newEntries.map((e) => e.id)])
  }

  const filteredHits = useMemo(() => {
    const q = appliedQuery.trim().toLowerCase()
    return HITS.filter((hit) => {
      const inSelectedFile = selectedFileIds.includes(hit.fileId)
      const matchesQuery =
        q.length === 0 ||
        hit.label.toLowerCase().includes(q) ||
        hit.fileName.toLowerCase().includes(q)
      return inSelectedFile && matchesQuery
    })
  }, [appliedQuery, selectedFileIds])

  const toggleFile = (fileId: string, checked: boolean) => {
    setSelectedFileIds((prev) =>
      checked ? [...new Set([...prev, fileId])] : prev.filter((id) => id !== fileId),
    )
  }

  const selectAll = () => setSelectedFileIds(files.map((f) => f.id))
  const clearAll = () => setSelectedFileIds([])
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
              />
              <Button onClick={runSearch}>Search</Button>
            </div>
            <Separator />
            <ScrollArea className="flex-1 pr-3">
              <div className="space-y-2">
                {files.map((file) => {
                  const checked = selectedFileIds.includes(file.id)
                  const count = HITS.filter((h) => h.fileId === file.id).length

                  return (
                    <label
                      key={file.id}
                      className="flex cursor-pointer items-start justify-between gap-2 rounded-md border p-2 hover:bg-muted/50"
                    >
                      <div className="flex items-start gap-2">
                        <Checkbox
                          checked={checked}
                          onCheckedChange={(v) => toggleFile(file.id, Boolean(v))}
                        />
                        <span className="break-all text-sm">{file.name}</span>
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
            {filteredHits.length === 0 ? (
              <div className="rounded-md border border-dashed p-8 text-center text-sm text-muted-foreground">
                No matches for selected files/query.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {filteredHits.map((hit) => (
                  <Card key={hit.id} className="overflow-hidden">
                    <img
                      src={hit.url}
                      alt={hit.label}
                      className="h-44 w-full object-cover"
                      loading="lazy"
                    />
                    <CardFooter className="flex-col items-start gap-1 p-3">
                      <p className="line-clamp-1 text-sm font-medium">{hit.label}</p>
                      <p className="line-clamp-1 text-xs text-muted-foreground">{hit.fileName}</p>
                    </CardFooter>
                  </Card>
                ))}
              </div>
            )}
            </ScrollArea>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default App