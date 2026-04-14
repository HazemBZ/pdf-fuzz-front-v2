export type SearchHit = {
  id: string
  fileId: string
  fileName: string
  label: string
  url: string
}

export type KeywordHitResponse = {
  file: string
  matchedFiles: string[]
  matchedImages?: string[]
  keyword: string
}

export type FileMeta = {
  name: string
  path: string
}

export type FileOption = {
  id: string
  name: string
}
