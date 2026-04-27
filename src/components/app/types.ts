export type SearchHit = {
  id: string
  upload_id: string
  fileId: string
  fileName: string
  label: string
  url: string
}

export type KeywordHitResponse = {
  file: string
  upload_id: string
  matchedFiles: string[]
  matchedImages?: string[]
  keyword: string
}

export type FileMeta = {
  id: string
  name: string
  path: string
  status: string
}

export type FileOption = {
  id: string
  name: string
  path: string
  status?: "Processing" | "Ready" | "Error"
}
