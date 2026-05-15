import { useState } from 'react'

import { CoordinateForm } from './components/CoordinateForm'
import { DropZone } from './components/DropZone'
import { ImageList } from './components/ImageList'
import { ReferenceImagePanel } from './components/ReferenceImagePanel'
import { ResultsList } from './components/ResultsList'
import type { GpsCoordinates, ImageGpsInfo, WriteGpsResult } from '../shared/types'
import {
  isValidLatitude,
  isValidLongitude,
  parseCoordinateInput,
} from './utils/coordinates'
import {
  dedupeFilePaths,
  extractFilePaths,
  getFilename,
  isSupportedImagePath,
} from './utils/files'

export function App() {
  const [referenceImage, setReferenceImage] = useState<ImageGpsInfo | null>(null)
  const [targetImages, setTargetImages] = useState<ImageGpsInfo[]>([])
  const [manualLatitude, setManualLatitude] = useState('')
  const [manualLongitude, setManualLongitude] = useState('')
  const [activeCoordinates, setActiveCoordinates] =
    useState<GpsCoordinates | null>(null)
  const [isReadingReference, setIsReadingReference] = useState(false)
  const [referenceError, setReferenceError] = useState<string | null>(null)
  const [isReadingTargets, setIsReadingTargets] = useState(false)
  const [targetError, setTargetError] = useState<string | null>(null)
  const [results, setResults] = useState<WriteGpsResult[]>([])
  const [isWriting, setIsWriting] = useState(false)

  function setCoordinates(coordinates: GpsCoordinates) {
    setActiveCoordinates(coordinates)
    setManualLatitude(String(coordinates.latitude))
    setManualLongitude(String(coordinates.longitude))
  }

  function handleCoordinateChange(field: 'latitude' | 'longitude', value: string) {
    const nextLatitude = field === 'latitude' ? value : manualLatitude
    const nextLongitude = field === 'longitude' ? value : manualLongitude

    if (field === 'latitude') {
      setManualLatitude(value)
    } else {
      setManualLongitude(value)
    }

    const parsedLatitude = parseCoordinateInput(nextLatitude)
    const parsedLongitude = parseCoordinateInput(nextLongitude)

    if (
      parsedLatitude !== null &&
      parsedLongitude !== null &&
      isValidLatitude(parsedLatitude) &&
      isValidLongitude(parsedLongitude)
    ) {
      setActiveCoordinates({
        latitude: parsedLatitude,
        longitude: parsedLongitude,
      })
      return
    }

    setActiveCoordinates(null)
  }

  async function handleApplyCoordinates() {
    if (activeCoordinates === null || targetImages.length === 0 || isWriting) {
      return
    }

    setIsWriting(true)
    setResults([])

    try {
      const writeResults = await window.gpsApp.writeManyGps({
        filePaths: targetImages.map((image) => image.filePath),
        latitude: activeCoordinates.latitude,
        longitude: activeCoordinates.longitude,
      })

      setResults(writeResults)
    } finally {
      setIsWriting(false)
    }
  }

  async function handleReferenceDrop(files: File[]) {
    await handleReferencePaths(extractFilePaths(files))
  }

  async function handleReferencePaths(filePaths: string[]) {
    const referencePath = filePaths.find(isSupportedImagePath)

    if (!referencePath) {
      setReferenceError('Drop a supported image file.')
      return
    }

    setIsReadingReference(true)
    setReferenceError(null)

    try {
      const result = await window.gpsApp.readGps(referencePath)

      setReferenceImage(result)

      if (result.coordinates) {
        setCoordinates(result.coordinates)
      } else {
        setActiveCoordinates(null)
        setManualLatitude('')
        setManualLongitude('')
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)

      setReferenceImage({
        filePath: referencePath,
        filename: getFilename(referencePath),
        coordinates: null,
        error: message,
      })
      setActiveCoordinates(null)
      setManualLatitude('')
      setManualLongitude('')
      setReferenceError(message)
    } finally {
      setIsReadingReference(false)
    }
  }

  async function handleTargetDrop(files: File[]) {
    await handleTargetPaths(extractFilePaths(files))
  }

  async function handleTargetPaths(filePaths: string[]) {
    const existingPaths = targetImages.map((image) => image.filePath)
    const supportedPaths = filePaths.filter(isSupportedImagePath)
    const newPaths = dedupeFilePaths(existingPaths, supportedPaths)

    if (newPaths.length === 0) {
      setTargetError(
        filePaths.length === 0 ? 'Choose supported image files.' : 'No new images to add.',
      )
      return
    }

    setIsReadingTargets(true)
    setTargetError(null)

    try {
      const readImages = await window.gpsApp.readManyGps(newPaths)
      setTargetImages((currentImages) => [...currentImages, ...readImages])
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)

      setTargetImages((currentImages) => [
        ...currentImages,
        ...newPaths.map((filePath) => ({
          filePath,
          filename: getFilename(filePath),
          coordinates: null,
          error: message,
        })),
      ])
    } finally {
      setIsReadingTargets(false)
    }
  }

  async function handleSelectReference() {
    const filePaths = await window.gpsApp.selectImages({
      multiple: false,
      title: 'Choose reference image',
    })

    if (filePaths.length > 0) {
      await handleReferencePaths(filePaths)
    }
  }

  async function handleSelectTargets() {
    const filePaths = await window.gpsApp.selectImages({
      multiple: true,
      title: 'Choose target images',
    })

    if (filePaths.length > 0) {
      await handleTargetPaths(filePaths)
    }
  }

  return (
    <main className="app-shell">
      <section className="app-header">
        <h1>GPS Utility</h1>
        <p className="lede">
          Copy GPS coordinates from one image, or enter them manually, then write
          them to a batch.
        </p>
        <p className="safety-note">
          ExifTool may create *_original backup files next to your images.
        </p>
      </section>

      <ReferenceImagePanel
        errorMessage={referenceError ?? referenceImage?.error ?? null}
        isReading={isReadingReference}
        onFiles={handleReferenceDrop}
        onSelect={handleSelectReference}
        referenceImage={referenceImage}
      />

      <section className="panel">
        <div className="panel-heading">
          <div>
            <h2>Target images</h2>
            <p>Drop images to read current GPS metadata.</p>
          </div>
          {isReadingTargets ? <span className="loading">Reading...</span> : null}
        </div>

        <DropZone
          actionLabel="Choose targets"
          disabled={isReadingTargets}
          label="Drop target images"
          multiple
          onFiles={handleTargetDrop}
          onSelect={handleSelectTargets}
        />

        {targetError ? (
          <p className="reference-error" role="alert">
            {targetError}
          </p>
        ) : null}

        <ImageList images={targetImages} />
      </section>

      <CoordinateForm
        activeCoordinates={activeCoordinates}
        disabled={targetImages.length === 0 || isWriting}
        manualLatitude={manualLatitude}
        manualLongitude={manualLongitude}
        onApply={handleApplyCoordinates}
        onLatChange={(value) => handleCoordinateChange('latitude', value)}
        onLonChange={(value) => handleCoordinateChange('longitude', value)}
      />

      <ResultsList results={results} isWriting={isWriting} />
    </main>
  )
}
