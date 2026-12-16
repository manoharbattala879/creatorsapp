import { useEffect, useRef, useState } from 'react'
import { motion, useMotionValue } from 'framer-motion'
import { ZoomIn, ZoomOut } from 'lucide-react'
import { Modal } from '../../components/ui/Modal'
import { Button } from '../../components/ui/Button'

/**
 * "Crop your photo" modal.
 *
 * How the crop works (good thing to explain in an interview):
 *  1. The image is shown inside a fixed viewport (W x H) and can be dragged (framer-motion drag)
 *     and zoomed (range slider).
 *  2. A circle of diameter D in the centre marks what will be kept.
 *  3. On "Save Photo" we redraw the same view onto a <canvas>, clip it to a circle and export a PNG
 *     data URL. The maths: position of the image relative to the circle's top-left, scaled up to the
 *     output size.
 */
const W = 360
const H = 260
const D = 200 // circle diameter in the preview
const OUT = 400 // exported image size in px

interface Props {
  src: string | null
  onCancel: () => void
  onSave: (dataUrl: string) => void
}

export function CropModal({ src, onCancel, onSave }: Props) {
  const imgRef = useRef<HTMLImageElement>(null)
  const [nat, setNat] = useState({ w: 0, h: 0 })
  const [zoom, setZoom] = useState(1)
  const x = useMotionValue(0)
  const y = useMotionValue(0)

  // reset whenever a new picture is chosen
  useEffect(() => {
    setZoom(1)
    x.set(0)
    y.set(0)
  }, [src, x, y])

  // scale so the shorter side exactly fills the circle at zoom = 1
  const base = nat.w ? D / Math.min(nat.w, nat.h) : 1
  const scale = base * zoom
  const w = nat.w * scale
  const h = nat.h * scale

  const save = () => {
    const img = imgRef.current
    if (!img) return
    const f = OUT / D
    const relX = x.get() - w / 2 + D / 2 // image left edge relative to the circle's left edge
    const relY = y.get() - h / 2 + D / 2
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = OUT
    const ctx = canvas.getContext('2d')!
    ctx.beginPath()
    ctx.arc(OUT / 2, OUT / 2, OUT / 2, 0, Math.PI * 2)
    ctx.clip()
    ctx.drawImage(img, relX * f, relY * f, w * f, h * f)
    onSave(canvas.toDataURL('image/png'))
  }

  return (
    <Modal open={!!src} onClose={onCancel} className="w-[440px] p-6">
      <h2 className="text-center text-sm font-semibold">Crop your photo</h2>
      <p className="mx-auto mt-1 max-w-[300px] text-center text-[11px] leading-4 text-muted">
        For best results, use a PNG or JPG image of at least 200 × 200px.
      </p>

      <div className="relative mx-auto mt-4 overflow-hidden rounded-lg bg-black" style={{ width: W, height: H }}>
        {src && (
          <motion.img
            ref={imgRef}
            src={src}
            alt="Photo to crop"
            draggable={false}
            drag
            dragMomentum={false}
            onLoad={(e) => setNat({ w: e.currentTarget.naturalWidth, h: e.currentTarget.naturalHeight })}
            style={{ x, y, width: w || undefined, height: h || undefined, left: (W - w) / 2, top: (H - h) / 2, maxWidth: 'none' }}
            className="absolute cursor-grab select-none active:cursor-grabbing"
          />
        )}
        {/* dark mask with a circular hole */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{ background: `radial-gradient(circle ${D / 2}px at center, transparent ${D / 2 - 1}px, rgba(0,0,0,.6) ${D / 2}px)` }}
        />
        <div
          className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white/80"
          style={{ width: D, height: D }}
        />
      </div>

      <div className="mx-auto mt-4 flex w-[360px] items-center gap-3 text-muted">
        <ZoomOut className="size-4" />
        <input
          type="range"
          min={1}
          max={3}
          step={0.01}
          value={zoom}
          onChange={(e) => setZoom(+e.target.value)}
          aria-label="Zoom"
          className="h-1 flex-1 cursor-pointer accent-ink"
        />
        <ZoomIn className="size-4" />
      </div>

      <div className="mt-5 flex items-center justify-end gap-2">
        <Button variant="ghost" size="sm" onClick={onCancel}>
          Cancel
        </Button>
        <Button size="sm" onClick={save}>
          Save Photo
        </Button>
      </div>
    </Modal>
  )
}
