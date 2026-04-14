import { useState } from "react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { chunkUploadFiles, filterNonUploaded } from "@/lib/uploadHelpers"

export const FILES_META_QUERY_KEY = ["get-files-meta"] as const

export function useFileUpload() {
  const [uploadTotalFiles, setUploadTotalFiles] = useState(0)
  const [uploadCompletedFiles, setUploadCompletedFiles] = useState(0)
  const queryClient = useQueryClient()

  const uploadMutation = useMutation({
    mutationFn: async (fileList: FileList) => {
      const pdfFiles = Array.from(fileList).filter((file) =>
        file.name.toLowerCase().endsWith(".pdf")
      )

      if (pdfFiles.length === 0) {
        setUploadTotalFiles(0)
        setUploadCompletedFiles(0)
        return
      }

      const [filteredFiles, hashes] = await filterNonUploaded(pdfFiles)
      setUploadTotalFiles(filteredFiles.length)
      setUploadCompletedFiles(0)

      if (filteredFiles.length === 0) {
        return
      }

      await new Promise<void>((resolve, reject) => {
        chunkUploadFiles(
          [filteredFiles, hashes],
          () => {
            setUploadCompletedFiles((previousValue) => previousValue + 1)
          },
          () => {
            resolve()
          }
        ).catch((error: unknown) => reject(error))
      })
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: FILES_META_QUERY_KEY })
      await queryClient.refetchQueries({ queryKey: FILES_META_QUERY_KEY })
    },
  })

  const handleUploadChange = (fileList: FileList | null) => {
    if (!fileList) return
    uploadMutation.mutate(fileList)
  }

  const uploadProgressPercent =
    uploadTotalFiles > 0
      ? Math.round((uploadCompletedFiles / uploadTotalFiles) * 100)
      : 0

  return {
    handleUploadChange,
    isUploading: uploadMutation.isPending,
    isUploadSuccess: uploadMutation.isSuccess,
    isUploadError: uploadMutation.isError,
    uploadTotalFiles,
    uploadCompletedFiles,
    uploadProgressPercent,
  }
}
