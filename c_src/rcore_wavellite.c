// =============================================================================
// Wavellite Worker-Safe Raylib 6.0 Core Platform Backend (`rcore_wavellite.c`)
// =============================================================================
// Compiles Raylib 6.0 `rcore.c` + `rlgl` + `raymath` + `rcamera` + `rgestures`
// without any `window` or `document` DOM dependencies so Raylib runs inside
// Wavellite's isolated Sandbox Web Worker over:
//   - WebGL 2.0 `OffscreenCanvas` -> zero-copy `ImageBitmap` frame presentation
//   - Lock-free `SharedArrayBuffer` (`fbSab`) keyboard/mouse/wheel/touch input
//   - Cooperative non-busy frame pacing (`Atomics.wait` + Crystal fiber tick)
// =============================================================================

#include "config.h"

#undef SUPPORT_BUSY_WAIT_LOOP
#define SUPPORT_BUSY_WAIT_LOOP 0
#undef SUPPORT_PARTIALBUSY_WAIT_LOOP
#define SUPPORT_PARTIALBUSY_WAIT_LOOP 0

#include <stdbool.h>
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <time.h>

static int wavellite_rcore_nanosleep(const struct timespec *req, struct timespec *rem);
#define nanosleep wavellite_rcore_nanosleep
#include "rcore.c"
#undef nanosleep

typedef struct WavelliteFbInputSnapshot {
    int32_t should_close;
    int32_t focused;
    int32_t resized;
    int32_t width;
    int32_t height;
    int32_t mouse_x;
    int32_t mouse_y;
    int32_t mouse_dx_q8;
    int32_t mouse_dy_q8;
    int32_t mouse_buttons;
    int32_t wheel_x_q8;
    int32_t wheel_y_q8;
    int32_t cursor_on_screen;
    int32_t cursor_locked;
    int32_t key_pressed_count;
    int32_t key_pressed[16];
    int32_t char_pressed_count;
    int32_t char_pressed[16];
    int32_t touch_count;
    int32_t touch_x[8];
    int32_t touch_y[8];
    int32_t touch_id[8];
    uint8_t key_down[512];
} WavelliteFbInputSnapshot;

extern int wavellite_fb_init(int width, int height, const char *title, int flags);
extern void wavellite_fb_close(void);
extern void wavellite_fb_set_title(const char *title);
extern void wavellite_fb_set_size(int width, int height);
extern void wavellite_fb_set_cursor_state(int hidden, int locked, int cursor_shape);
extern void wavellite_fb_set_clipboard(const char *text);
extern int wavellite_fb_get_clipboard(char *buf, int max_len);
extern void wavellite_fb_present(int width, int height, int fps);
extern int wavellite_fb_poll_input(WavelliteFbInputSnapshot *out_snap);
extern int wavellite_wait_ms(int ms);
extern void wavellite_raudio_pump(void);
extern void __wavellite_on_frame_tick(void);

typedef struct {
    bool cursorLocked;
    char clipboardBuf[4096];
} WavellitePlatformData;

static WavellitePlatformData wvPlatform = { 0 };

static void *wavellite_gl_get_proc(const char *name)
{
    (void)name;
    return NULL;
}

static int wavellite_rcore_nanosleep(const struct timespec *req, struct timespec *rem)
{
    if (rem)
    {
        rem->tv_sec = 0;
        rem->tv_nsec = 0;
    }
    if (!req) return 0;

    double total_ms_f = (double)req->tv_sec * 1000.0 + (double)req->tv_nsec / 1000000.0;
    int rem_ms = (int)(total_ms_f + 0.5);
    if (rem_ms <= 0)
    {
        wavellite_raudio_pump();
        __wavellite_on_frame_tick();
        return 0;
    }

    while (rem_ms > 0)
    {
        wavellite_raudio_pump();
        __wavellite_on_frame_tick();
        int slice = rem_ms > 10 ? 10 : rem_ms;
        wavellite_wait_ms(slice);
        rem_ms -= slice;
    }
    wavellite_raudio_pump();
    return 0;
}

bool WindowShouldClose(void)
{
    if (CORE.Window.ready) return CORE.Window.shouldClose;
    return true;
}

void ToggleFullscreen(void)
{
    if (FLAG_IS_SET(CORE.Window.flags, FLAG_FULLSCREEN_MODE))
        FLAG_CLEAR(CORE.Window.flags, FLAG_FULLSCREEN_MODE);
    else
        FLAG_SET(CORE.Window.flags, FLAG_FULLSCREEN_MODE);
}

void ToggleBorderlessWindowed(void)
{
    if (FLAG_IS_SET(CORE.Window.flags, FLAG_BORDERLESS_WINDOWED_MODE))
        FLAG_CLEAR(CORE.Window.flags, FLAG_BORDERLESS_WINDOWED_MODE);
    else
        FLAG_SET(CORE.Window.flags, FLAG_BORDERLESS_WINDOWED_MODE);
}

void MaximizeWindow(void)
{
    FLAG_SET(CORE.Window.flags, FLAG_WINDOW_MAXIMIZED);
}

void MinimizeWindow(void)
{
    FLAG_SET(CORE.Window.flags, FLAG_WINDOW_MINIMIZED);
}

void RestoreWindow(void)
{
    FLAG_CLEAR(CORE.Window.flags, FLAG_WINDOW_MAXIMIZED);
    FLAG_CLEAR(CORE.Window.flags, FLAG_WINDOW_MINIMIZED);
}

void SetWindowState(unsigned int flags)
{
    CORE.Window.flags |= flags;
}

void ClearWindowState(unsigned int flags)
{
    CORE.Window.flags &= ~flags;
}

void SetWindowIcon(Image image)
{
    (void)image;
}

void SetWindowIcons(Image *images, int count)
{
    (void)images;
    (void)count;
}

void SetWindowTitle(const char *title)
{
    CORE.Window.title = title;
    wavellite_fb_set_title(title ? title : "Wavellite Framebuffer");
}

void SetWindowPosition(int x, int y)
{
    CORE.Window.position.x = x;
    CORE.Window.position.y = y;
}

void SetWindowMonitor(int monitor)
{
    (void)monitor;
}

void SetWindowMinSize(int width, int height)
{
    CORE.Window.screenMin.width = width;
    CORE.Window.screenMin.height = height;
}

void SetWindowMaxSize(int width, int height)
{
    CORE.Window.screenMax.width = width;
    CORE.Window.screenMax.height = height;
}

void SetWindowSize(int width, int height)
{
    if (width <= 0 || height <= 0) return;
    CORE.Window.screen.width = width;
    CORE.Window.screen.height = height;
    CORE.Window.display.width = width;
    CORE.Window.display.height = height;
    CORE.Window.render.width = width;
    CORE.Window.render.height = height;
    CORE.Window.currentFbo.width = width;
    CORE.Window.currentFbo.height = height;
    wavellite_fb_set_size(width, height);
    SetupViewport(width, height);
}

void SetWindowOpacity(float opacity)
{
    (void)opacity;
}

void SetWindowFocused(void)
{
    FLAG_CLEAR(CORE.Window.flags, FLAG_WINDOW_UNFOCUSED);
}

void *GetWindowHandle(void)
{
    return NULL;
}

int GetMonitorCount(void)
{
    return 1;
}

int GetCurrentMonitor(void)
{
    return 0;
}

Vector2 GetMonitorPosition(int monitor)
{
    (void)monitor;
    return (Vector2){ 0.0f, 0.0f };
}

int GetMonitorWidth(int monitor)
{
    (void)monitor;
    return CORE.Window.display.width > 0 ? CORE.Window.display.width : 1280;
}

int GetMonitorHeight(int monitor)
{
    (void)monitor;
    return CORE.Window.display.height > 0 ? CORE.Window.display.height : 720;
}

int GetMonitorPhysicalWidth(int monitor)
{
    (void)monitor;
    return 340;
}

int GetMonitorPhysicalHeight(int monitor)
{
    (void)monitor;
    return 190;
}

int GetMonitorRefreshRate(int monitor)
{
    (void)monitor;
    return 60;
}

const char *GetMonitorName(int monitor)
{
    (void)monitor;
    return "Wavellite Virtual Framebuffer";
}

Vector2 GetWindowPosition(void)
{
    return (Vector2){ (float)CORE.Window.position.x, (float)CORE.Window.position.y };
}

Vector2 GetWindowScaleDPI(void)
{
    return (Vector2){ 1.0f, 1.0f };
}

void SetClipboardText(const char *text)
{
    if (!text) return;
    strncpy(wvPlatform.clipboardBuf, text, sizeof(wvPlatform.clipboardBuf) - 1);
    wvPlatform.clipboardBuf[sizeof(wvPlatform.clipboardBuf) - 1] = '\0';
    wavellite_fb_set_clipboard(wvPlatform.clipboardBuf);
}

const char *GetClipboardText(void)
{
    wavellite_fb_get_clipboard(wvPlatform.clipboardBuf, (int)sizeof(wvPlatform.clipboardBuf));
    return wvPlatform.clipboardBuf;
}

Image GetClipboardImage(void)
{
    Image image = { 0 };
    return image;
}

void ShowCursor(void)
{
    CORE.Input.Mouse.cursorHidden = false;
    wavellite_fb_set_cursor_state(0, wvPlatform.cursorLocked ? 1 : 0, CORE.Input.Mouse.cursor);
}

void HideCursor(void)
{
    CORE.Input.Mouse.cursorHidden = true;
    wavellite_fb_set_cursor_state(1, wvPlatform.cursorLocked ? 1 : 0, CORE.Input.Mouse.cursor);
}

void EnableCursor(void)
{
    wvPlatform.cursorLocked = false;
    CORE.Input.Mouse.cursorHidden = false;
    SetMousePosition(CORE.Window.screen.width / 2, CORE.Window.screen.height / 2);
    wavellite_fb_set_cursor_state(0, 0, CORE.Input.Mouse.cursor);
}

void DisableCursor(void)
{
    wvPlatform.cursorLocked = true;
    CORE.Input.Mouse.cursorHidden = true;
    SetMousePosition(CORE.Window.screen.width / 2, CORE.Window.screen.height / 2);
    wavellite_fb_set_cursor_state(1, 1, CORE.Input.Mouse.cursor);
}

void SwapScreenBuffer(void)
{
#if defined(GRAPHICS_API_OPENGL_33) || defined(GRAPHICS_API_OPENGL_ES2)
    glFlush();
#endif
    int fps = 0;
    if (CORE.Time.frame > 0.0001) fps = (int)(1.0 / CORE.Time.frame + 0.5);
    wavellite_fb_present(CORE.Window.render.width, CORE.Window.render.height, fps);
    wavellite_raudio_pump();
    __wavellite_on_frame_tick();
}

double GetTime(void)
{
    struct timespec ts = { 0 };
    clock_gettime(CLOCK_MONOTONIC, &ts);
    unsigned long long int nanoSeconds =
        (unsigned long long int)ts.tv_sec * 1000000000LLU +
        (unsigned long long int)ts.tv_nsec;
    return (double)(nanoSeconds - CORE.Time.base) * 1e-9;
}

void OpenURL(const char *url)
{
    (void)url;
}

int SetGamepadMappings(const char *mappings)
{
    (void)mappings;
    return 0;
}

void SetGamepadVibration(int gamepad, float leftMotor, float rightMotor, float duration)
{
    (void)gamepad;
    (void)leftMotor;
    (void)rightMotor;
    (void)duration;
}

void SetMousePosition(int x, int y)
{
    CORE.Input.Mouse.currentPosition = (Vector2){ (float)x, (float)y };
    CORE.Input.Mouse.previousPosition = CORE.Input.Mouse.currentPosition;
}

void SetMouseCursor(int cursor)
{
    CORE.Input.Mouse.cursor = cursor;
    wavellite_fb_set_cursor_state(
        CORE.Input.Mouse.cursorHidden ? 1 : 0,
        wvPlatform.cursorLocked ? 1 : 0,
        cursor
    );
}

const char *GetKeyName(int key)
{
    static char single[2] = { 0, 0 };
    if (key >= 32 && key <= 126)
    {
        single[0] = (char)key;
        return single;
    }
    return "";
}

void PollInputEvents(void)
{
#if SUPPORT_GESTURES_SYSTEM
    UpdateGestures();
#endif

    CORE.Input.Keyboard.keyPressedQueueCount = 0;
    CORE.Input.Keyboard.charPressedQueueCount = 0;
    CORE.Input.Gamepad.lastButtonPressed = 0;
    CORE.Window.resizedLastFrame = false;

    for (int i = 0; i < MAX_KEYBOARD_KEYS; i++)
    {
        CORE.Input.Keyboard.previousKeyState[i] = CORE.Input.Keyboard.currentKeyState[i];
        CORE.Input.Keyboard.keyRepeatInFrame[i] = 0;
    }

    for (int i = 0; i < MAX_MOUSE_BUTTONS; i++)
    {
        CORE.Input.Mouse.previousButtonState[i] = CORE.Input.Mouse.currentButtonState[i];
    }

    CORE.Input.Mouse.previousWheelMove = CORE.Input.Mouse.currentWheelMove;
    CORE.Input.Mouse.currentWheelMove = (Vector2){ 0.0f, 0.0f };
    CORE.Input.Mouse.previousPosition = CORE.Input.Mouse.currentPosition;

    for (int i = 0; i < MAX_TOUCH_POINTS; i++)
    {
        CORE.Input.Touch.previousTouchState[i] = CORE.Input.Touch.currentTouchState[i];
    }

    WavelliteFbInputSnapshot snap;
    memset(&snap, 0, sizeof(snap));
    if (wavellite_fb_poll_input(&snap) == 0)
    {
        if (snap.should_close) CORE.Window.shouldClose = true;

        if (snap.focused)
            FLAG_CLEAR(CORE.Window.flags, FLAG_WINDOW_UNFOCUSED);
        else
            FLAG_SET(CORE.Window.flags, FLAG_WINDOW_UNFOCUSED);

        if (snap.resized && FLAG_IS_SET(CORE.Window.flags, FLAG_WINDOW_RESIZABLE) &&
            snap.width > 0 && snap.height > 0 &&
            (snap.width != CORE.Window.screen.width || snap.height != CORE.Window.screen.height))
        {
            CORE.Window.screen.width = snap.width;
            CORE.Window.screen.height = snap.height;
            CORE.Window.display.width = snap.width;
            CORE.Window.display.height = snap.height;
            CORE.Window.render.width = snap.width;
            CORE.Window.render.height = snap.height;
            CORE.Window.currentFbo.width = snap.width;
            CORE.Window.currentFbo.height = snap.height;
            SetupViewport(snap.width, snap.height);
            CORE.Window.resizedLastFrame = true;
        }

        for (int k = 0; k < 512 && k < MAX_KEYBOARD_KEYS; k++)
        {
            CORE.Input.Keyboard.currentKeyState[k] = snap.key_down[k] ? 1 : 0;
        }

        int kCount = snap.key_pressed_count;
        if (kCount > MAX_KEY_PRESSED_QUEUE) kCount = MAX_KEY_PRESSED_QUEUE;
        if (kCount > 16) kCount = 16;
        for (int i = 0; i < kCount; i++)
        {
            int key = snap.key_pressed[i];
            if (key > 0 && key < MAX_KEYBOARD_KEYS)
            {
                CORE.Input.Keyboard.keyPressedQueue[CORE.Input.Keyboard.keyPressedQueueCount++] = key;
                if (CORE.Input.Keyboard.previousKeyState[key] == 1)
                {
                    CORE.Input.Keyboard.keyRepeatInFrame[key] = 1;
                }
                if (CORE.Input.Keyboard.exitKey > 0 && key == CORE.Input.Keyboard.exitKey &&
                    CORE.Input.Keyboard.previousKeyState[key] == 0)
                {
                    CORE.Window.shouldClose = true;
                }
            }
        }

        int cCount = snap.char_pressed_count;
        if (cCount > MAX_CHAR_PRESSED_QUEUE) cCount = MAX_CHAR_PRESSED_QUEUE;
        if (cCount > 16) cCount = 16;
        for (int i = 0; i < cCount; i++)
        {
            if (snap.char_pressed[i] > 0)
            {
                CORE.Input.Keyboard.charPressedQueue[CORE.Input.Keyboard.charPressedQueueCount++] = snap.char_pressed[i];
            }
        }

        CORE.Input.Mouse.cursorOnScreen = snap.cursor_on_screen != 0;
        if (wvPlatform.cursorLocked || snap.cursor_locked)
        {
            float cx = (float)(CORE.Window.screen.width / 2);
            float cy = (float)(CORE.Window.screen.height / 2);
            float dx = (float)snap.mouse_dx_q8 / 256.0f;
            float dy = (float)snap.mouse_dy_q8 / 256.0f;
            CORE.Input.Mouse.previousPosition = (Vector2){ cx, cy };
            CORE.Input.Mouse.currentPosition = (Vector2){ cx + dx, cy + dy };
        }
        else
        {
            CORE.Input.Mouse.currentPosition = (Vector2){ (float)snap.mouse_x, (float)snap.mouse_y };
        }

        for (int b = 0; b < 5 && b < MAX_MOUSE_BUTTONS; b++)
        {
            CORE.Input.Mouse.currentButtonState[b] = ((snap.mouse_buttons >> b) & 1) ? 1 : 0;
        }

        CORE.Input.Mouse.currentWheelMove = (Vector2){
            (float)snap.wheel_x_q8 / 256.0f,
            (float)snap.wheel_y_q8 / 256.0f
        };

        int tCount = snap.touch_count;
        if (tCount < 0) tCount = 0;
        if (tCount > 8) tCount = 8;
        if (tCount > MAX_TOUCH_POINTS) tCount = MAX_TOUCH_POINTS;
        CORE.Input.Touch.pointCount = tCount;
        for (int t = 0; t < MAX_TOUCH_POINTS; t++)
        {
            if (t < tCount)
            {
                CORE.Input.Touch.currentTouchState[t] = 1;
                CORE.Input.Touch.position[t] = (Vector2){ (float)snap.touch_x[t], (float)snap.touch_y[t] };
                CORE.Input.Touch.pointId[t] = snap.touch_id[t];
            }
            else
            {
                CORE.Input.Touch.currentTouchState[t] = 0;
            }
        }
    }

    wavellite_raudio_pump();
}

int InitPlatform(void)
{
    if (CORE.Window.screen.width <= 0) CORE.Window.screen.width = 800;
    if (CORE.Window.screen.height <= 0) CORE.Window.screen.height = 450;

    FLAG_CLEAR(CORE.Window.flags, FLAG_WINDOW_MINIMIZED);
    FLAG_CLEAR(CORE.Window.flags, FLAG_WINDOW_MAXIMIZED);
    FLAG_CLEAR(CORE.Window.flags, FLAG_WINDOW_TOPMOST);

    const char *title = (CORE.Window.title && CORE.Window.title[0] != '\0')
        ? CORE.Window.title
        : "Wavellite Raylib";

    int rc = wavellite_fb_init(
        CORE.Window.screen.width,
        CORE.Window.screen.height,
        title,
        (int)CORE.Window.flags
    );
    if (rc != 0)
    {
        TRACELOG(LOG_FATAL, "PLATFORM: Wavellite OffscreenCanvas WebGL2 initialization failed");
        return -1;
    }

    wvPlatform.cursorLocked = false;
    CORE.Window.ready = true;
    CORE.Window.display.width = CORE.Window.screen.width;
    CORE.Window.display.height = CORE.Window.screen.height;
    CORE.Window.render.width = CORE.Window.screen.width;
    CORE.Window.render.height = CORE.Window.screen.height;
    CORE.Window.currentFbo.width = CORE.Window.render.width;
    CORE.Window.currentFbo.height = CORE.Window.render.height;

#if defined(GRAPHICS_API_OPENGL_ES2) || defined(GRAPHICS_API_OPENGL_33)
    const char *extStr = (const char *)glGetString(GL_EXTENSIONS);
    if (extStr != NULL)
    {
        rlLoadExtensions(wavellite_gl_get_proc);
    }
    RLGL.ExtSupported.texNPOT = true;
    RLGL.ExtSupported.texDepth = true;
    RLGL.ExtSupported.texDepthWebGL = true;
    RLGL.ExtSupported.texFloat32 = true;
    RLGL.ExtSupported.maxDepthBits = 24;
#endif

    InitTimer();
    if (CORE.Time.target <= 0.0)
    {
        CORE.Time.target = 1.0 / 60.0;
    }
    CORE.Storage.basePath = GetWorkingDirectory();

    PollInputEvents();
    TRACELOG(LOG_INFO, "PLATFORM: WAVELLITE (WebWorker OffscreenCanvas WebGL2): Initialized (%ix%i)",
        CORE.Window.screen.width, CORE.Window.screen.height);
    return 0;
}

void ClosePlatform(void)
{
    wvPlatform.cursorLocked = false;
    wavellite_fb_close();
}
