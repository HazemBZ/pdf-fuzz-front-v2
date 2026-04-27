import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
import type { SearchHit } from "@/components/app/types"
import useFileStore from "@/stores/fileStore"

type SearchResultsPanelProps = {
  filteredHits: SearchHit[]
  isFetchingHits: boolean
  isHitsError: boolean
  appliedQuery: string
  onSelectHit: (hit: SearchHit) => void
}

type Status = "Queued" | "Processing" | "Success" | "Failed"

const BadgeOption = (status: string) => {
  switch (status) {
    case "Processing":
      return (
        <Badge className="absolute top-2 right-2 bg-yellow-500 text-white">
          Processing
        </Badge>
      )

    case "Queued":
      return (
        <Badge className="absolute top-2 right-2 bg-blue-500 text-white">
          Queued
        </Badge>
      )
    case "Success":
      return (
        <Badge className="absolute top-2 right-2 bg-green-500 text-white">
          Success
        </Badge>
      )
    case "Failed":
      return (
        <Badge className="absolute top-2 right-2 bg-red-500 text-white">
          Failed
        </Badge>
      )
    default:
      return null
  }
}

export function SearchResultsPanel({
  filteredHits,
  isFetchingHits,
  isHitsError,
  appliedQuery,
  onSelectHit,
}: SearchResultsPanelProps) {
  const files = useFileStore((s) => s.files)

  console.log("Rendering SearchResultsPanel with hits:", filteredHits)
  console.log("Current files in store:", files)

  return (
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
              {filteredHits.map((hit) => {
                const status = files.get(hit.upload_id)?.status
                console.log(
                  `Hit: ${hit.label}, File: ${hit.upload_id}, Status: ${status}`
                )

                return (
                  <Card
                    key={`${hit.id}-${status}`} // Include status in key to force re-render on status change
                    className="cursor-pointer overflow-hidden transition-shadow hover:shadow-md relative"
                    onClick={() => onSelectHit(hit)}
                  >
                    {/* {BadgeOption(status as Status)} */}
                    {status !== "Success" ? (
                      <div className="flex h-44 w-full items-center justify-center bg-muted/10">
                        <svg
                          className="h-8 w-8 animate-spin text-muted-foreground"
                          xmlns="http://www.w3.org/2000/svg"
                          viewBox="0 0 24 24"
                          aria-hidden
                        >
                          <circle
                            className="opacity-25"
                            cx="12"
                            cy="12"
                            r="10"
                            stroke="currentColor"
                            strokeWidth="4"
                            fill="none"
                          />
                          <path
                            className="opacity-75"
                            fill="currentColor"
                            d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                          />
                        </svg>
                      </div>
                    ) : (
                      <img
                        src={hit.url}
                        alt={hit.label}
                        className="h-44 w-full object-cover"
                        loading="lazy"
                      />
                    )}

                    <CardFooter className="flex-col items-start gap-1 p-3">
                      <p className="line-clamp-1 text-sm font-medium">
                        {hit.label}
                      </p>
                      <p className="line-clamp-1 text-xs text-muted-foreground">
                        {hit.fileName}
                      </p>
                    </CardFooter>
                  </Card>
                )
              })}
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  )
}
