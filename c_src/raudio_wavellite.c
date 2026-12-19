// =============================================================================
// Wavellite Worker-Safe Raylib 6.0 Audio Engine (`raudio_wavellite.c`)
// =============================================================================
// Wraps upstream Raylib 6.0 `raudio.c` (`-DMA_NO_DEVICE_IO -DMA_NO_THREADING`)
// so 100% of Raylib's decoders (`WAV`, `OGG`, `MP3`, `QOA`, `FLAC`, `XM`, `MOD`),
// `Wave`, `Sound`, `Music`, `AudioStream`, and `AudioProcessor` mixing work
// inside Wavellite's single-threaded Sandbox Web Worker and stream stereo
// 44.1 kHz Float32 PCM chunks to the browser's main-thread WebAudio context.
// =============================================================================

#define MA_ENABLE_ONLY_SPECIFIC_BACKENDS
#define MA_ENABLE_NULL
#define AUDIO_DEVICE_FORMAT ma_format_f32
#define AUDIO_DEVICE_CHANNELS 2
#define AUDIO_DEVICE_SAMPLE_RATE 44100

#define InitAudioDevice Raylib_Orig_InitAudioDevice
#define CloseAudioDevice Raylib_Orig_CloseAudioDevice
#define SetMasterVolume Raylib_Orig_SetMasterVolume
#define GetMasterVolume Raylib_Orig_GetMasterVolume

#include "raudio.c"

#undef InitAudioDevice
#undef CloseAudioDevice
#undef SetMasterVolume
#undef GetMasterVolume

extern int wavellite_audio_init(int sample_rate, int channels);
extern void wavellite_audio_close(void);
extern int wavellite_audio_queued_frames(void);
extern void wavellite_audio_push_pcm(const float *interleaved_f32, int frame_count, int sample_rate);

static float wavellite_master_volume = 1.0f;

void InitAudioDevice(void)
{
    if (AUDIO.System.isReady) return;

    memset(&AUDIO.System.context, 0, sizeof(AUDIO.System.context));
    memset(&AUDIO.System.device, 0, sizeof(AUDIO.System.device));
    ma_mutex_init(&AUDIO.System.lock);

    AUDIO.System.device.sampleRate = AUDIO_DEVICE_SAMPLE_RATE;
    AUDIO.System.device.playback.format = AUDIO_DEVICE_FORMAT;
    AUDIO.System.device.playback.channels = AUDIO_DEVICE_CHANNELS;
    AUDIO.System.device.playback.internalFormat = AUDIO_DEVICE_FORMAT;
    AUDIO.System.device.playback.internalChannels = AUDIO_DEVICE_CHANNELS;
    AUDIO.System.device.playback.internalSampleRate = AUDIO_DEVICE_SAMPLE_RATE;
    AUDIO.System.device.playback.internalPeriodSizeInFrames = 512;

    wavellite_master_volume = 1.0f;
    AUDIO.System.isReady = true;

    wavellite_audio_init(AUDIO_DEVICE_SAMPLE_RATE, AUDIO_DEVICE_CHANNELS);
    TRACELOG(LOG_INFO, "AUDIO: Wavellite WebAudio PCM streamer initialized (44100 Hz, Stereo f32)");
}

void CloseAudioDevice(void)
{
    if (!AUDIO.System.isReady) return;

    ma_mutex_uninit(&AUDIO.System.lock);
    AUDIO.System.isReady = false;
    if (AUDIO.System.pcmBuffer != NULL)
    {
        RL_FREE(AUDIO.System.pcmBuffer);
        AUDIO.System.pcmBuffer = NULL;
    }
    AUDIO.System.pcmBufferSize = 0;
    wavellite_audio_close();
    TRACELOG(LOG_INFO, "AUDIO: Wavellite WebAudio PCM streamer closed");
}

void SetMasterVolume(float volume)
{
    if (volume < 0.0f) volume = 0.0f;
    wavellite_master_volume = volume;
}

float GetMasterVolume(void)
{
    return wavellite_master_volume;
}

__attribute__((export_name("wavellite_raudio_pump"), visibility("default")))
void wavellite_raudio_pump(void)
{
    static bool in_pump = false;
    if (in_pump || !AUDIO.System.isReady) return;
    in_pump = true;

    bool anyActive = (AUDIO.mixedProcessor != NULL);
    if (!anyActive)
    {
        for (rAudioBuffer *buf = AUDIO.Buffer.first; buf != NULL; buf = buf->next)
        {
            if (buf->playing && !buf->paused)
            {
                anyActive = true;
                break;
            }
        }
    }
    if (!anyActive)
    {
        in_pump = false;
        return;
    }

    // Keep ~6144 stereo frames (~139 ms at 44.1 kHz) buffered in the lock-free
    // SharedArrayBuffer AudioWorklet ring so 15-30 FPS rendering never underruns.
    const int targetQueuedFrames = 6144;
    const int chunkFrames = 512;
    int queued = wavellite_audio_queued_frames();
    if (queued < 0) queued = 0;

    float mixBuf[512 * 2];
    int safetyChunks = 0;
    while (queued < targetQueuedFrames && safetyChunks < 16)
    {
        memset(mixBuf, 0, sizeof(mixBuf));
        OnSendAudioDataToDevice(&AUDIO.System.device, mixBuf, NULL, (ma_uint32)chunkFrames);

        if (wavellite_master_volume != 1.0f)
        {
            const float vol = wavellite_master_volume;
            for (int i = 0; i < chunkFrames * 2; i++)
            {
                mixBuf[i] *= vol;
            }
        }

        for (int i = 0; i < chunkFrames * 2; i++)
        {
            if (mixBuf[i] > 1.0f) mixBuf[i] = 1.0f;
            else if (mixBuf[i] < -1.0f) mixBuf[i] = -1.0f;
        }

        wavellite_audio_push_pcm(mixBuf, chunkFrames, (int)AUDIO.System.device.sampleRate);
        queued += chunkFrames;
        safetyChunks++;
    }

    in_pump = false;
}
