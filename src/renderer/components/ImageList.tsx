import type { ImageGpsInfo } from '../../shared/types'

type ImageListProps = {
  images: ImageGpsInfo[]
}

function formatCoordinate(value: number): string {
  return value.toFixed(6)
}

export function ImageList({ images }: ImageListProps) {
  if (images.length === 0) {
    return <p className="empty-state">No target images yet.</p>
  }

  return (
    <ul className="image-list">
      {images.map((image) => (
        <li className="image-row" key={image.filePath}>
          <div>
            <strong>{image.filename}</strong>
            <span>{image.filePath}</span>
          </div>
          <p className={image.error ? 'status error' : 'status'}>
            {image.error
              ? image.error
              : image.coordinates
                ? `${formatCoordinate(image.coordinates.latitude)}, ${formatCoordinate(
                    image.coordinates.longitude,
                  )}`
                : 'No GPS data'}
          </p>
        </li>
      ))}
    </ul>
  )
}
