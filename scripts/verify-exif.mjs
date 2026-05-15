#!/usr/bin/env node

import { execFileSync } from 'node:child_process'
import { createRequire } from 'node:module'
import fs from 'node:fs/promises'
import { existsSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const require = createRequire(import.meta.url)
const ts = require('typescript')

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const rootDir = path.resolve(__dirname, '..')
const fixturesDir = path.join(rootDir, 'fixtures')
const noGpsPath = path.join(fixturesDir, 'no-gps.jpg')
const writeTargetPath = path.join(fixturesDir, 'to-write.jpg')
const writeBackupPath = `${writeTargetPath}_original`
const missingPath = path.join(fixturesDir, 'missing.jpg')
const targetCoordinates = { latitude: 37.7749, longitude: -122.4194 }
const tolerance = 0.0001

const tinyJpegBase64 =
  '/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////2wBDAf//////////////////////////////////////////////////////////////////////////////////////wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAX/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIQAxAAAAH/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/9oACAEBAAEFAqf/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oACAEDAQE/ASP/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oACAECAQE/ASP/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/9oACAEBAAY/Al//xAAUEAEAAAAAAAAAAAAAAAAAAAAA/9oACAEBAAE/IV//2gAMAwEAAgADAAAAEP/EABQRAQAAAAAAAAAAAAAAAAAAABD/2gAIAQMBAT8QH//EABQRAQAAAAAAAAAAAAAAAAAAABD/2gAIAQIBAT8QH//EABQQAQAAAAAAAAAAAAAAAAAAABD/2gAIAQEAAT8QH//Z'

function detail(value) {
  return JSON.stringify(value, null, 2)
}

function near(actual, expected) {
  return typeof actual === 'number' && Math.abs(actual - expected) <= tolerance
}

function check(name, pass, info) {
  return { name, pass, info }
}

function exiftoolVersion() {
  try {
    return execFileSync('exiftool', ['-ver'], { encoding: 'utf8' }).trim()
  } catch (error) {
    return `not found: ${error instanceof Error ? error.message : String(error)}`
  }
}

function rawGpsTags(filePath) {
  try {
    return execFileSync(
      'exiftool',
      ['-GPSLatitude', '-GPSLatitudeRef', '-GPSLongitude', '-GPSLongitudeRef', '-n', filePath],
      { encoding: 'utf8' },
    ).trim()
  } catch (error) {
    return error instanceof Error ? error.message : String(error)
  }
}

async function loadWrapper() {
  const sourcePath = path.join(rootDir, 'src/main/exif.ts')
  const buildDir = path.join(__dirname, '.verify-build')
  const builtPath = path.join(buildDir, 'exif.cjs')
  const source = await fs.readFile(sourcePath, 'utf8')
  const transpiled = ts.transpileModule(source, {
    fileName: sourcePath,
    compilerOptions: {
      esModuleInterop: true,
      module: ts.ModuleKind.CommonJS,
      moduleResolution: ts.ModuleResolutionKind.NodeJs,
      target: ts.ScriptTarget.ES2022,
    },
    reportDiagnostics: true,
  })

  const errors = (transpiled.diagnostics ?? []).filter(
    (diagnostic) => diagnostic.category === ts.DiagnosticCategory.Error,
  )
  if (errors.length > 0) {
    throw new Error(
      ts.formatDiagnosticsWithColorAndContext(errors, {
        getCanonicalFileName: (fileName) => fileName,
        getCurrentDirectory: () => rootDir,
        getNewLine: () => '\n',
      }),
    )
  }

  await fs.mkdir(buildDir, { recursive: true })
  await fs.writeFile(builtPath, transpiled.outputText)
  const wrapper = require(builtPath)
  await fs.rm(buildDir, { recursive: true, force: true })
  return wrapper
}

async function resetFixtures() {
  await fs.mkdir(fixturesDir, { recursive: true })
  if (!existsSync(noGpsPath)) {
    await fs.writeFile(noGpsPath, Buffer.from(tinyJpegBase64, 'base64'))
  }
  await fs.copyFile(noGpsPath, writeTargetPath)
  await fs.rm(writeBackupPath, { force: true })
}

async function main() {
  await resetFixtures()

  const results = []
  let wrapper
  try {
    wrapper = await loadWrapper()
    const { readGps, readManyGps, writeGps } = wrapper

    const noGps = await readGps(noGpsPath)
    results.push(
      check('read no GPS as null', noGps.coordinates === null, noGps),
    )

    const writeResult = await writeGps(writeTargetPath, targetCoordinates)
    results.push(check('write GPS succeeds', writeResult.success === true, writeResult))

    const written = await readGps(writeTargetPath)
    results.push(
      check(
        'read written GPS matches',
        near(written.coordinates?.latitude, targetCoordinates.latitude) &&
          near(written.coordinates?.longitude, targetCoordinates.longitude),
        { expected: targetCoordinates, wrapperRead: written, rawExifTool: rawGpsTags(writeTargetPath) },
      ),
    )

    results.push(
      check('backup file created', existsSync(writeBackupPath), {
        backupPath: writeBackupPath,
      }),
    )

    let missingResult
    let missingCrash = null
    try {
      missingResult = (await readManyGps([missingPath]))[0]
    } catch (error) {
      missingCrash = error instanceof Error ? error.message : String(error)
    }
    results.push(
      check(
        'missing file returns per-file error',
        missingCrash === null &&
          missingResult?.coordinates === null &&
          typeof missingResult?.error === 'string' &&
          missingResult.error.length > 0,
        { missingCrash, missingResult },
      ),
    )
  } finally {
    if (wrapper?.closeExifTool) {
      await wrapper.closeExifTool()
    }
  }

  console.log(`ExifTool system: ${exiftoolVersion()}`)
  for (const result of results) {
    console.log(`${result.pass ? 'PASS' : 'FAIL'} ${result.name}`)
    console.log(detail(result.info))
  }

  if (results.some((result) => !result.pass)) {
    process.exitCode = 1
  }
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
