import { useCallback, useEffect, useRef, useState } from 'react'
import type { CameraError, CameraStatus, FacingMode } from '../../../types/camera'
import { checkCameraSupport, getErrorName, toCameraError } from '../lib/cameraErrors'

// Ask high; the browser gives the closest the camera supports
const HIGH_RES = { width: { ideal: 4096 }, height: { ideal: 2160 } }

export function useCamera() {
    const [stream, setStream] = useState<MediaStream | null>(null)
    const [status, setStatus] = useState<CameraStatus>('idle')
    const [error, setError] = useState<CameraError | null>(null)
    const [facingMode, setFacingMode] = useState<FacingMode>('environment')

    const streamRef = useRef<MediaStream | null>(null)
    // Bumped on every start/stop, so an older slow request can't overwrite a newer one
    const requestId = useRef(0)

    const releaseStream = useCallback(() => {
        requestId.current += 1
        stopTracks(streamRef.current)
        streamRef.current = null
    }, [])

    const start = useCallback(
        async (mode: FacingMode) => {
            const supportError = checkCameraSupport()
            if (supportError) {
                setError(supportError)
                setStatus('error')
                return
            }

            releaseStream()
            const id = requestId.current
            setStream(null)
            setError(null)
            setStatus('starting')

            try {
                const newStream = await openCamera(mode)

                if (id !== requestId.current) {
                    stopTracks(newStream)
                    return
                }

                streamRef.current = newStream
                setStream(newStream)
                setFacingMode(getActualFacingMode(newStream))
                setStatus('ready')
            } catch (err) {
                if (id !== requestId.current) return
                setError(toCameraError(err))
                setStatus('error')
            }
        },
        [releaseStream],
    )

    const stop = useCallback(() => {
        releaseStream()
        setStream(null)
        setStatus('idle')
    }, [releaseStream])

    const switchCamera = useCallback(() => {
        void start(facingMode === 'user' ? 'environment' : 'user')
    }, [facingMode, start])

    // Turn the camera off when the component using this hook unmounts
    useEffect(() => {
        return () => releaseStream()
    }, [releaseStream])

    return { stream, status, error, facingMode, start, stop, switchCamera }
}

async function openCamera(mode: FacingMode): Promise<MediaStream> {
    try {
        return await navigator.mediaDevices.getUserMedia({
            video: { facingMode: { ideal: mode }, ...HIGH_RES },
            audio: false,
        })
    } catch (err) {
        // Some devices reject the size hints; retry with only the camera direction
        if (getErrorName(err) !== 'OverconstrainedError') throw err

        return navigator.mediaDevices.getUserMedia({
            video: { facingMode: { ideal: mode } },
            audio: false,
        })
    }
}

function stopTracks(stream: MediaStream | null) {
    stream?.getTracks().forEach((track) => track.stop())
}

// Phones report which way the camera faces; laptop webcams usually don't, and they face the user
function getActualFacingMode(stream: MediaStream): FacingMode {
    const reported = stream.getVideoTracks()[0]?.getSettings().facingMode
    return reported === 'environment' ? 'environment' : 'user'
}