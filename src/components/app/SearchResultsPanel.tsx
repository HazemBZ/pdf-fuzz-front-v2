import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
import type { SearchHit } from "@/components/app/types"

type SearchResultsPanelProps = {
  filteredHits: SearchHit[]
  isFetchingHits: boolean
  isHitsError: boolean
  appliedQuery: string
  onSelectHit: (hit: SearchHit) => void
}

export function SearchResultsPanel({
  filteredHits,
  isFetchingHits,
  isHitsError,
  appliedQuery,
  onSelectHit,
}: SearchResultsPanelProps) {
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
              {filteredHits.map((hit) => (
                <Card
                  key={hit.id}
                  className="cursor-pointer overflow-hidden transition-shadow hover:shadow-md"
                  onClick={() => onSelectHit(hit)}
                >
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
  )
}
