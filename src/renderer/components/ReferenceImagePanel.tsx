import type { ImageGpsInfo } from '../../shared/types'
import { DropZone } from './DropZone'

type ReferenceImagePanelProps = {
  referenceImage: ImageGpsInfo | null
  isReading: boolean
  errorMessage: string | null
  onFiles: (files: File[]) => void
  onSelect: () => void
}

function formatCoordinate(value: number) {
  return value.toFixed(6)
}

export function ReferenceImagePanel({
  referenceImage,
  isReading,
  errorMessage,
  onFiles,
  onSelect,
}: ReferenceImagePanelProps) {
  return (
    <section className="panel">
      <div className="panel-heading">
        <div>
          <h2>Reference image</h2>
          <p>Use one GPS-tagged image as source coordinates.</p>
        </div>
        {isReading ? <span className="loading">Reading...</span> : null}
      </div>

      {!referenceImage ? (
        <DropZone
          actionLabel="Choose reference"
          disabled={isReading}
          label="Drop reference image here"
          multiple={false}
          onFiles={onFiles}
          onSelect={onSelect}
        />
      ) : (
        <div className="reference-card">
          <div>
            <strong>{referenceImage.filename}</strong>
            <span>{referenceImage.filePath}</span>
          </div>

          {referenceImage.coordinates ? (
            <dl className="gps-readout">
              <div>
                <dt>Lat</dt>
                <dd>{formatCoordinate(referenceImage.coordinates.latitude)}</dd>
              </div>
              <div>
                <dt>Lng</dt>
                <dd>{formatCoordinate(referenceImage.coordinates.longitude)}</dd>
              </div>
            </dl>
          ) : (
            <p className="status error">No GPS in this image</p>
          )}
        </div>
      )}

      {referenceImage ? (
        <div className="reference-replace">
          <DropZone
            actionLabel="Choose reference"
            disabled={isReading}
            label="Drop reference image here"
            multiple={false}
            onFiles={onFiles}
            onSelect={onSelect}
          />
        </div>
      ) : null}

      {errorMessage ? (
        <p className="reference-error" role="alert">
          {errorMessage}
        </p>
      ) : null}
    </section>
  )
}
