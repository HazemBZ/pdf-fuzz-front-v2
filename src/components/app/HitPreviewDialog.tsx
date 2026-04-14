import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import type { SearchHit } from "@/components/app/types"

type HitPreviewDialogProps = {
  selectedHit: SearchHit | null
  onClose: () => void
}

export function HitPreviewDialog({ selectedHit, onClose }: HitPreviewDialogProps) {
  return (
    <Dialog open={Boolean(selectedHit)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="w-[95vw] sm:max-w-xl">
        <DialogHeader>
          <DialogTitle className="break-all">{selectedHit?.fileName}</DialogTitle>
        </DialogHeader>
        {selectedHit ? (
          <div className="overflow-hidden rounded-md border">
            <img
              src={selectedHit.url}
              alt={selectedHit.label}
              className="w-full object-contain"
            />
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  )
}
