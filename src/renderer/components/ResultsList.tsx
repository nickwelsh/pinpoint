import type { WriteGpsResult } from '../../shared/types'

type ResultsListProps = {
  results: WriteGpsResult[]
  isWriting: boolean
}

export function ResultsList({ results, isWriting }: ResultsListProps) {
  if (!isWriting && results.length === 0) {
    return null
  }

  const successCount = results.filter((result) => result.success).length
  const failedCount = results.length - successCount

  return (
    <section className="panel">
      <div className="panel-heading">
        <div>
          <h2>Write results</h2>
          {results.length > 0 ? (
            <p>
              Done: {successCount} succeeded, {failedCount} failed
            </p>
          ) : null}
        </div>
        {isWriting ? <span className="loading">Writing...</span> : null}
      </div>

      {results.length > 0 ? (
        <ul className="image-list">
          {results.map((result) => (
            <li className="image-row" key={result.filePath}>
              <div>
                <strong>{result.filename}</strong>
                <span>{result.filePath}</span>
              </div>
              <p className={result.success ? 'status' : 'status error'}>
                {result.success ? 'Succeeded' : `Failed: ${result.error ?? 'Unknown error'}`}
              </p>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  )
}
