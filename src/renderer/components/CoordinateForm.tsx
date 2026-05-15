import type { GpsCoordinates } from '../../shared/types'
import {
  isValidLatitude,
  isValidLongitude,
  parseCoordinateInput,
} from '../utils/coordinates'

type CoordinateFormProps = {
  manualLatitude: string
  manualLongitude: string
  activeCoordinates: GpsCoordinates | null
  disabled: boolean
  onLatChange: (value: string) => void
  onLonChange: (value: string) => void
  onApply: () => void
}

export function CoordinateForm({
  manualLatitude,
  manualLongitude,
  activeCoordinates,
  disabled,
  onLatChange,
  onLonChange,
  onApply,
}: CoordinateFormProps) {
  const parsedLatitude = parseCoordinateInput(manualLatitude)
  const parsedLongitude = parseCoordinateInput(manualLongitude)
  const latitudeInvalid =
    manualLatitude.trim() !== '' &&
    (parsedLatitude === null || !isValidLatitude(parsedLatitude))
  const longitudeInvalid =
    manualLongitude.trim() !== '' &&
    (parsedLongitude === null || !isValidLongitude(parsedLongitude))

  return (
    <section className="panel coordinate-form">
      <h2>Manual coordinates</h2>

      <div className="field-grid">
        <label className="field">
          <span>Latitude</span>
          <input
            aria-invalid={latitudeInvalid}
            inputMode="decimal"
            onChange={(event) => onLatChange(event.target.value)}
            placeholder="37.7749"
            type="text"
            value={manualLatitude}
          />
          {latitudeInvalid ? (
            <span className="field-error">Latitude must be -90 to 90.</span>
          ) : null}
        </label>

        <label className="field">
          <span>Longitude</span>
          <input
            aria-invalid={longitudeInvalid}
            inputMode="decimal"
            onChange={(event) => onLonChange(event.target.value)}
            placeholder="-122.4194"
            type="text"
            value={manualLongitude}
          />
          {longitudeInvalid ? (
            <span className="field-error">Longitude must be -180 to 180.</span>
          ) : null}
        </label>
      </div>

      <button disabled={activeCoordinates === null || disabled} onClick={onApply}>
        Apply GPS to Images
      </button>

      <p className="active-coordinates">
        {activeCoordinates
          ? `Active: ${activeCoordinates.latitude}, ${activeCoordinates.longitude}`
          : 'Active: none'}
      </p>
    </section>
  )
}
