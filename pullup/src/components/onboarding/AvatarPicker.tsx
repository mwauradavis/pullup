'use client'
import { useEffect, useRef, useState } from 'react'
import Button from '@/components/ui/Button'
import Toast from '@/components/ui/Toast'
import { compress } from '@/lib/image'

export default function AvatarPicker({ onPick }: { onPick: (blob: Blob) => void }) {
  const video = useRef<HTMLVideoElement>(null)
  const [stream, setStream] = useState<MediaStream | null>(null)
  const [preview, setPreview] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (video.current && stream) video.current.srcObject = stream
    return () => stream?.getTracks().forEach((t) => t.stop())
  }, [stream])

  async function use(source: Blob) {
    try {
      const blob = await compress(source)
      setPreview(URL.createObjectURL(blob))
      onPick(blob)
      setStream(null)
    } catch {
      setError("That photo didn't load. Try another one.")
    }
  }

  async function openCamera() {
    setError('')
    try {
      setStream(await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } }))
    } catch {
      setError("Couldn't open the camera. Choose from your gallery instead.")
    }
  }

  function shoot() {
    const v = video.current!
    const canvas = document.createElement('canvas')
    canvas.width = v.videoWidth
    canvas.height = v.videoHeight
    canvas.getContext('2d')!.drawImage(v, 0, 0)
    canvas.toBlob((b) => b && use(b), 'image/jpeg')
  }

  return (
    <div className="space-y-3 text-center">
      <div className="mx-auto h-44 w-44 overflow-hidden rounded-full border-2 border-lime bg-surface">
        {stream ? (
          <video ref={video} autoPlay playsInline muted className="h-full w-full object-cover" />
        ) : preview ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={preview} alt="Your photo" className="h-full w-full object-cover" />
        ) : (
          <span className="flex h-full items-center justify-center text-5xl">🙂</span>
        )}
      </div>
      <Toast message={error} />
      {stream ? (
        <Button type="button" onClick={shoot}>Snap it</Button>
      ) : (
        <Button type="button" variant="ghost" onClick={openCamera}>Take photo</Button>
      )}
      <label className="block cursor-pointer text-violet underline">
        Choose from gallery
        <input type="file" accept="image/*" className="sr-only"
          onChange={(e) => e.target.files?.[0] && use(e.target.files[0])} />
      </label>
    </div>
  )
}
