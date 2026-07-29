import axios from "axios"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { apiBase } from "@/settings"
import { FILES_META_QUERY_KEY } from "@/components/app/hooks/useFileUpload"

export type DeleteFileResult = {
  upload_id: string
  status: "deleted" | "missing" | "conflict" | "error"
  error?: string
}

export type DeleteFilesResponse = {
  results: DeleteFileResult[]
}

type DeleteFilesSuccessHandler = (response: DeleteFilesResponse) => void

export function useDeleteFiles() {
  const queryClient = useQueryClient()

  const deleteMutation = useMutation({
    mutationFn: async (uploadIds: string[]) => {
      const response = await axios.post<DeleteFilesResponse>(
        `${apiBase}/api/fuzz/file/delete`,
        { upload_ids: uploadIds }
      )
      return response.data
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: FILES_META_QUERY_KEY })
      await queryClient.refetchQueries({ queryKey: FILES_META_QUERY_KEY })
    },
  })

  return {
    deleteFiles: (uploadIds: string[], onSuccess: DeleteFilesSuccessHandler) =>
      deleteMutation.mutate(uploadIds, { onSuccess }),
    isDeleting: deleteMutation.isPending,
    isDeleteError: deleteMutation.isError,
  }
}
