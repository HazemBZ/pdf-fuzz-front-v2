import { useMemo } from "react"
import axios from "axios"
import { useQuery } from "@tanstack/react-query"
import { targetServer } from "@/settings"
import type { KeywordHitResponse, SearchHit } from "@/components/app/types"

type UseKeywordHitsParams = {
  appliedQuery: string
  selectedFilesForSearch: string[]
}

export function useKeywordHits({
  appliedQuery,
  selectedFilesForSearch,
}: UseKeywordHitsParams) {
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
        upload_id: row.upload_id,
        fileId: row.file,
        fileName: row.file,
        label: row.keyword,
        url: `http://${targetServer}/api/fuzz/image/path/${encodeURIComponent(imageName)}`,
      }))
    )
  }, [keywordHitsResponse])

  return {
    filteredHits,
    isFetchingHits,
    isHitsError,
  }
}
