<template>
  <section class="kids-piano" :class="{ reveal: !isFullscreen }" :aria-label="t('kidsPiano.stageLabel')" style="--rd: 80ms">
    <Teleport to="body" :disabled="!isFullscreen">
    <div ref="stageRef" class="piano-stage" :class="{ 'is-celebrating': celebrating, 'is-fullscreen': isFullscreen }" :style="{ '--song-color': currentSong.color, '--song-soft': currentSong.soft }">
      <div class="stage-inner">
        <div class="stage-head">
          <p class="stage-eyebrow">
            <span class="eyebrow-dots" aria-hidden="true">
              <i /><i /><i /><i /><i />
            </span>
            {{ t('kidsPiano.pickSong') }}
          </p>
          <div class="stage-tools">
            <button
              type="button"
              class="fullscreen-toggle"
              :aria-label="isFullscreen ? t('kidsPiano.fullscreenExit') : t('kidsPiano.fullscreenEnter')"
              :title="isFullscreen ? t('kidsPiano.fullscreenExit') : t('kidsPiano.fullscreenEnter')"
              @click="toggleFullscreen"
            >
              <svg v-if="!isFullscreen" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="h-[18px] w-[18px]" aria-hidden="true">
                <path d="M8 3H5a2 2 0 0 0-2 2v3" />
                <path d="M21 8V5a2 2 0 0 0-2-2h-3" />
                <path d="M3 16v3a2 2 0 0 0 2 2h3" />
                <path d="M16 21h3a2 2 0 0 0 2-2v-3" />
              </svg>
              <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="h-[18px] w-[18px]" aria-hidden="true">
                <path d="M8 3v3a2 2 0 0 1-2 2H3" />
                <path d="M21 8h-3a2 2 0 0 1-2-2V3" />
                <path d="M3 16h3a2 2 0 0 1 2 2v3" />
                <path d="M16 21v-3a2 2 0 0 1 2-2h3" />
              </svg>
              <span class="fullscreen-label">{{ isFullscreen ? t('kidsPiano.fullscreenExit') : t('kidsPiano.fullscreenEnter') }}</span>
            </button>
            <button
              type="button"
              class="sound-toggle"
              :class="{ 'is-off': muted }"
              :aria-pressed="!muted"
              :aria-label="muted ? t('kidsPiano.soundOff') : t('kidsPiano.soundOn')"
              :title="muted ? t('kidsPiano.soundOn') : t('kidsPiano.soundOff')"
              @click="muted = !muted"
            >
              <svg v-if="!muted" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="h-[18px] w-[18px]" aria-hidden="true">
                <path d="M11 5L6 9H3v6h3l5 4V5z" />
                <path d="M15.5 8.5a5 5 0 0 1 0 7" />
                <path d="M18.5 5.5a9 9 0 0 1 0 13" />
              </svg>
              <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="h-[18px] w-[18px]" aria-hidden="true">
                <path d="M11 5L6 9H3v6h3l5 4V5z" />
                <path d="M22 9l-6 6M16 9l6 6" />
              </svg>
            </button>
          </div>
        </div>

        <div class="song-track" role="group" :aria-label="t('kidsPiano.pickSong')">
          <button
            v-for="song in library"
            :key="song.id"
            type="button"
            class="song-chip"
            :class="{ 'is-active': song.id === currentSongId }"
            :style="{ '--chip-color': song.color, '--chip-soft': song.soft }"
            :aria-pressed="song.id === currentSongId"
            @click="selectSong(song.id)"
          >
            <span class="song-icon" aria-hidden="true">{{ song.icon }}</span>
            <span class="song-name">{{ t(`kidsPiano.songs.${song.id}`) }}</span>
          </button>
        </div>

        <div class="status-strip" :class="{ 'is-done': completed, 'is-active-mode': mode !== 'free' }">
          <span class="status-icon" aria-hidden="true">{{ statusIcon }}</span>
          <div class="min-w-0 flex-1">
            <div class="flex items-start justify-between gap-2">
              <p class="status-title">{{ statusTitle }}</p>
              <span v-if="mode !== 'free'" class="status-count">{{ progressLabel }}</span>
            </div>
            <p :key="nudgeTick" class="status-hint" :class="{ 'is-nudge': nudge }" aria-live="polite">{{ statusHint }}</p>

            <div
              v-if="mode !== 'free'"
              class="progress-track"
              role="progressbar"
              :aria-label="t('kidsPiano.progressLabel')"
              :aria-valuemin="0"
              :aria-valuemax="totalNotes"
              :aria-valuenow="progressValue"
            >
              <span class="progress-fill" :style="{ width: progressPercent + '%' }" />
            </div>

            <div v-if="completed" class="stars" aria-hidden="true">
              <span>★</span><span>★</span><span>★</span>
            </div>
          </div>
        </div>

        <div class="timbre-row">
          <span class="timbre-label">{{ t('kidsPiano.timbreLabel') }}</span>
          <div class="timbre-options" role="group" :aria-label="t('kidsPiano.timbreLabel')">
            <button
              v-for="timbre in TIMBRES"
              :key="timbre.id"
              type="button"
              class="timbre-chip"
              :class="{ 'is-active': timbre.id === currentTimbreId }"
              :style="{ '--timbre-color': timbre.accent }"
              :aria-pressed="timbre.id === currentTimbreId"
              @click="selectTimbre(timbre.id)"
            >
              <span class="timbre-icon" aria-hidden="true">{{ timbre.icon }}</span>
              <span>{{ t(`kidsPiano.timbres.${timbre.id}`) }}</span>
            </button>
          </div>
        </div>

        <div class="keyboard" dir="ltr" @contextmenu.prevent>
          <button
            v-for="key in keys"
            :key="key.index"
            type="button"
            class="piano-key"
            :class="{
              'is-pressed': pressedCounts[key.index] > 0,
              'is-target': mode === 'follow' && !completed && targetIndex === key.index,
              'is-lit': mode === 'listen' && targetIndex === key.index
            }"
            :style="key.style"
            :aria-label="key.aria"
            :aria-keyshortcuts="key.pcKey"
            :data-note="key.index"
            @pointerdown="onKeyPointerDown(key.index, $event)"
            @click="onKeyClick(key.index, $event)"
          >
            <kbd class="key-pc" aria-hidden="true">{{ key.pcKey }}</kbd>
            <span class="key-number" :class="{ 'has-octave': key.high }">{{ key.degree }}</span>
            <span class="key-solfege">{{ key.label }}</span>
          </button>
        </div>

        <div class="controls">
          <button
            type="button"
            class="action-btn action-listen"
            :class="{ 'is-active': mode === 'listen' }"
            @click="toggleListen"
          >
            <svg v-if="mode === 'listen'" viewBox="0 0 24 24" fill="currentColor" class="h-4 w-4" aria-hidden="true">
              <rect x="6" y="6" width="12" height="12" rx="2.5" />
            </svg>
            <svg v-else viewBox="0 0 24 24" fill="currentColor" class="h-4 w-4" aria-hidden="true">
              <path d="M8 5.5v13a1 1 0 0 0 1.52.85l10.2-6.5a1 1 0 0 0 0-1.7L9.52 4.65A1 1 0 0 0 8 5.5z" />
            </svg>
            <span>{{ mode === 'listen' ? t('kidsPiano.stop') : t('kidsPiano.listen') }}</span>
          </button>

          <button
            type="button"
            class="action-btn action-follow"
            :class="{ 'is-active': mode === 'follow' && !completed }"
            @click="startFollow"
          >
            <svg viewBox="0 0 24 24" fill="currentColor" class="h-4 w-4" aria-hidden="true">
              <path d="M12 2.6l2.2 5.4 5.8.4-4.4 3.8 1.4 5.7L12 15l-5 2.9 1.4-5.7L4 8.4l5.8-.4L12 2.6z" />
            </svg>
            <span>{{ completed ? t('kidsPiano.playAgain') : t('kidsPiano.follow') }}</span>
          </button>

          <button v-if="mode !== 'free'" type="button" class="action-btn action-free" @click="enterFreePlay">
            <span>{{ t('kidsPiano.freePlay') }}</span>
          </button>
        </div>
        <p class="keyboard-hint">{{ t('kidsPiano.keyboardHint') }}</p>

        <div class="sheet-card">
          <div class="sheet-head">
            <div class="flex min-w-0 items-center gap-2.5">
              <span class="sheet-badge" aria-hidden="true">♪</span>
              <div class="min-w-0">
                <p class="sheet-title">{{ t('kidsPiano.sheetTitle') }}</p>
                <p class="sheet-sub">{{ t('kidsPiano.sheetSongLabel', { song: currentSongName }) }}</p>
              </div>
            </div>
            <span class="sheet-legend">
              <span class="legend-num" aria-hidden="true">1</span>
              <span aria-hidden="true">=</span>
              <span>{{ t('kidsPiano.highDo') }}</span>
            </span>
          </div>

          <div class="sheet-paper" dir="ltr">
            <div v-for="(line, lineIndex) in currentSong.lines" :key="lineIndex" class="sheet-line">
              <span
                v-for="note in line"
                :key="note.flatIndex"
                class="sheet-note"
                :class="sheetNoteClass(note.flatIndex)"
                :style="noteStyle(note.index)"
              >
                <span class="sheet-num" :class="{ 'has-octave': note.index === 7 }">{{ DEGREES[note.index] }}</span>
                <span v-for="dash in Math.max(0, note.beats - 1)" :key="dash" class="sheet-dash" aria-hidden="true">–</span>
              </span>
            </div>
          </div>
        </div>
      </div>

      <div v-if="celebrating" class="confetti-layer" aria-hidden="true">
        <span v-for="piece in confetti" :key="piece.id" class="confetti-piece" :style="piece.style" />
      </div>
    </div>
    </Teleport>
  </section>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

const { t } = useI18n()

// ---------------------------------------------------------------- data

// One octave of C major: do re mi fa sol la si + high do (C4..C5).
const FREQUENCIES = [261.63, 293.66, 329.63, 349.23, 392.0, 440.0, 493.88, 523.25]
const DEGREES = [1, 2, 3, 4, 5, 6, 7, 1]
const SOLFEGE_KEYS = ['do', 're', 'mi', 'fa', 'sol', 'la', 'si', 'highDo']
// Listen mode plays every song a little slower than its written tempo so
// children can follow each glowing key without the melody feeling rushed.
const LISTEN_SPEED = 0.88

// Candy-bright rainbow ramp. Dark ink on every key keeps big numerals and
// small solfege labels readable in both light and dark mode.
const KEY_PALETTE = [
  { light: '#FF8A8A', base: '#FF6B6B', dark: '#D94952', lip: '#A82E37', soft: '#FFE1E1', ink: '#3D0B0D' },
  { light: '#FFC27A', base: '#FFA94D', dark: '#D67C1E', lip: '#A65A0E', soft: '#FFF0DC', ink: '#3D2100' },
  { light: '#FFE27A', base: '#FFD43B', dark: '#D1A200', lip: '#9E7A00', soft: '#FFF8D6', ink: '#3D2D00' },
  { light: '#86E39A', base: '#51CF66', dark: '#2EA447', lip: '#1D7A32', soft: '#E1F8E5', ink: '#073B15' },
  { light: '#63DDBA', base: '#20C997', dark: '#119C73', lip: '#0A7757', soft: '#DEF8F1', ink: '#04382A' },
  { light: '#83C3FF', base: '#4DABF7', dark: '#2581D4', lip: '#1760A3', soft: '#E1F0FF', ink: '#06264D' },
  { light: '#B79DFF', base: '#9775FA', dark: '#7452DB', lip: '#5538AD', soft: '#EEE8FF', ink: '#24124D' },
  { light: '#FFA3C4', base: '#F783AC', dark: '#D45185', lip: '#A3345F', soft: '#FFE3EE', ink: '#4A0B24' }
]

// Warm, sustained piano voice. Each note is a stack of slightly inharmonic
// sine partials (with a detuned unison pair on the fundamental) that decay at
// their own rate: bright attack first, warm fundamental ringing out afterwards.
const PIANO_PARTIALS = [
  { ratio: 1, gain: 0.44, tau: 1.08, cents: -1.6, attack: 0.006 },
  { ratio: 1, gain: 0.17, tau: 1.02, cents: 2.2, attack: 0.006 },
  { ratio: 2.002, gain: 0.17, tau: 0.74, cents: 1.3, attack: 0.005 },
  { ratio: 3.006, gain: 0.085, tau: 0.48, cents: -1.2, attack: 0.004 },
  { ratio: 4.012, gain: 0.05, tau: 0.34, cents: 1.1, attack: 0.004 },
  { ratio: 5.02, gain: 0.028, tau: 0.24, cents: -0.9, attack: 0.003 },
  { ratio: 6.03, gain: 0.016, tau: 0.17, cents: 0.8, attack: 0.003 }
]

const TIMBRE_STORAGE_KEY = 'onlitools:kids-piano-timbre'

// Four playable voices, all synthesized locally from sine partials and a tiny
// filtered noise transient. Every preset is tuned so the same base level stays
// gentle for children's ears and never clips against the master compressor.
const TIMBRES = [
  {
    id: 'piano',
    icon: '🎹',
    accent: '#5B5CF0',
    baseMix: 0.37,
    ringBase: 2.55,
    pitchScale: (index) => Math.max(0.76, 1.12 - index * 0.045),
    body: { q: 0.55, startMult: 10, startMin: 2800, startMax: 6800, endMult: 3.6, endMin: 1150, endMax: 2600, tau: 0.32 },
    partials: PIANO_PARTIALS,
    noise: { type: 'bandpass', gain: 0.03, freqMult: 2.6, freqMin: 520, freqMax: 1800, q: 0.75, attack: 0.003, tau: 0.022, length: 0.1 }
  },
  {
    id: 'crystal',
    icon: '💎',
    accent: '#087EA4',
    baseMix: 0.29,
    ringBase: 2.95,
    pitchScale: (index) => Math.max(0.78, 1.14 - index * 0.038),
    body: { q: 0.72, startMult: 14, startMin: 4800, startMax: 11000, endMult: 8, endMin: 3200, endMax: 8500, tau: 0.35 },
    partials: [
      { ratio: 1, gain: 0.34, tau: 1.45, cents: -3.5, attack: 0.012 },
      { ratio: 1, gain: 0.2, tau: 1.32, cents: 3.5, attack: 0.01 },
      { ratio: 2.004, gain: 0.16, tau: 0.95, cents: 1.2, attack: 0.008 },
      { ratio: 3.012, gain: 0.11, tau: 0.72, cents: -1.5, attack: 0.007 },
      { ratio: 4.03, gain: 0.08, tau: 0.56, cents: 2, attack: 0.006 },
      { ratio: 5.06, gain: 0.055, tau: 0.44, cents: -2, attack: 0.005 },
      { ratio: 6.1, gain: 0.038, tau: 0.34, cents: 2.5, attack: 0.004 },
      { ratio: 8.18, gain: 0.022, tau: 0.26, cents: -1, attack: 0.004 }
    ],
    noise: { type: 'bandpass', gain: 0.012, freqMult: 6.2, freqMin: 2600, freqMax: 7000, q: 1.2, attack: 0.002, tau: 0.012, length: 0.04 }
  },
  {
    id: 'musicBox',
    icon: '🎠',
    accent: '#B45309',
    baseMix: 0.34,
    ringBase: 2.05,
    pitchScale: (index) => Math.max(0.8, 1.12 - index * 0.035),
    body: { q: 0.6, startMult: 13, startMin: 3600, startMax: 9500, endMult: 6.5, endMin: 2200, endMax: 5200, tau: 0.24 },
    partials: [
      { ratio: 1, gain: 0.42, tau: 0.72, cents: 1.5, attack: 0.004 },
      { ratio: 2.01, gain: 0.14, tau: 0.45, cents: -2, attack: 0.004 },
      { ratio: 3.02, gain: 0.13, tau: 0.32, cents: 2, attack: 0.003 },
      { ratio: 4.03, gain: 0.06, tau: 0.22, cents: 0, attack: 0.003 },
      { ratio: 5.97, gain: 0.075, tau: 0.18, cents: -2.5, attack: 0.003 },
      { ratio: 8.1, gain: 0.035, tau: 0.11, cents: 1.5, attack: 0.002 }
    ],
    noise: { type: 'bandpass', gain: 0.026, freqMult: 4.5, freqMin: 1600, freqMax: 5200, q: 1.6, attack: 0.002, tau: 0.012, length: 0.055 }
  },
  {
    id: 'marimba',
    icon: '🥁',
    accent: '#15803D',
    baseMix: 0.46,
    ringBase: 1.25,
    pitchScale: (index) => Math.max(0.82, 1.08 - index * 0.03),
    body: { q: 0.55, startMult: 7, startMin: 1500, startMax: 4200, endMult: 2.8, endMin: 650, endMax: 1800, tau: 0.22 },
    partials: [
      { ratio: 1, gain: 0.58, tau: 0.44, cents: 0, attack: 0.003 },
      { ratio: 3.96, gain: 0.15, tau: 0.17, cents: 1, attack: 0.002 },
      { ratio: 9.3, gain: 0.045, tau: 0.08, cents: -1, attack: 0.002 }
    ],
    noise: { type: 'bandpass', gain: 0.045, freqMult: 2.4, freqMin: 420, freqMax: 1500, q: 0.65, attack: 0.002, tau: 0.018, length: 0.06 }
  }
]

// Each line is one phrase of the tune: [noteIndex, beats]. Beats follow the
// usual rhythm of each song (0.5 = an eighth note); key 7 is high do ("1" with
// a dot above it).
const SONG_DEFS = [
  {
    id: 'twinkle',
    icon: '⭐',
    tempo: 126,
    color: '#E9A100',
    soft: '#FFF3C4',
    lines: [
      [[0, 1], [0, 1], [4, 1], [4, 1], [5, 1], [5, 1], [4, 2]],
      [[3, 1], [3, 1], [2, 1], [2, 1], [1, 1], [1, 1], [0, 2]],
      [[4, 1], [4, 1], [3, 1], [3, 1], [2, 1], [2, 1], [1, 2]],
      [[4, 1], [4, 1], [3, 1], [3, 1], [2, 1], [2, 1], [1, 2]],
      [[0, 1], [0, 1], [4, 1], [4, 1], [5, 1], [5, 1], [4, 2]],
      [[3, 1], [3, 1], [2, 1], [2, 1], [1, 1], [1, 1], [0, 2]]
    ]
  },
  {
    id: 'lightlyRow',
    icon: '🐝',
    tempo: 112,
    color: '#E07A12',
    soft: '#FFEBD3',
    lines: [
      [[4, 1], [2, 1], [2, 2], [3, 1], [1, 1], [1, 2]],
      [[0, 1], [1, 1], [2, 1], [3, 1], [4, 1], [4, 1], [4, 2]],
      [[4, 1], [2, 1], [2, 2], [3, 1], [1, 1], [1, 2]],
      [[0, 1], [2, 1], [4, 1], [4, 1], [0, 4]]
    ]
  },
  {
    id: 'mary',
    icon: '🐑',
    tempo: 114,
    color: '#2F9E68',
    soft: '#DDF5E7',
    lines: [
      [[2, 1], [1, 1], [0, 1], [1, 1], [2, 1], [2, 1], [2, 2]],
      [[1, 1], [1, 1], [1, 2], [2, 1], [4, 1], [4, 2]],
      [[2, 1], [1, 1], [0, 1], [1, 1], [2, 1], [2, 1], [2, 1], [2, 1]],
      [[1, 1], [1, 1], [2, 1], [1, 1], [0, 4]]
    ]
  },
  {
    id: 'london',
    icon: '🌉',
    tempo: 112,
    color: '#3B7FE8',
    soft: '#DFECFF',
    lines: [
      [[4, 1], [5, 1], [4, 1], [3, 1], [2, 1], [3, 1], [4, 2]],
      [[1, 1], [2, 1], [3, 2], [2, 1], [3, 1], [4, 2]],
      [[4, 1], [5, 1], [4, 1], [3, 1], [2, 1], [3, 1], [4, 2]],
      [[1, 1], [4, 1], [2, 1], [0, 3]]
    ]
  },
  {
    id: 'row',
    icon: '⛵',
    tempo: 104,
    color: '#1297A8',
    soft: '#D9F4F7',
    lines: [
      [[0, 1], [0, 1], [0, 1], [1, 1], [2, 2], [2, 1], [1, 1], [2, 1], [3, 1], [4, 2]],
      [[7, 1], [7, 1], [7, 1], [4, 1], [4, 1], [4, 1], [2, 1], [2, 1], [2, 1], [0, 1], [0, 1], [0, 1]],
      [[4, 1], [3, 1], [2, 1], [1, 1], [0, 2]]
    ]
  },
  {
    id: 'merryChristmas',
    icon: '🎄',
    tempo: 108,
    color: '#D6455D',
    soft: '#FFE4E9',
    lines: [
      [[0, 1], [3, 1], [3, 0.5], [4, 0.5], [3, 0.5], [2, 0.5], [1, 1], [1, 1]],
      [[1, 1], [4, 1], [4, 0.5], [5, 0.5], [4, 0.5], [3, 0.5], [2, 1], [0, 1]],
      [[0, 1], [5, 1], [5, 0.5], [6, 0.5], [5, 0.5], [4, 0.5], [3, 1], [1, 1]],
      [[0, 0.5], [0, 0.5], [1, 1], [4, 1], [2, 1], [3, 2]]
    ]
  }
]

// Flatten each song once and attach the flat index used for playback,
// progress and sheet highlighting.
const library = SONG_DEFS.map((def) => {
  let flatIndex = 0
  const lines = def.lines.map((line) =>
    line.map(([index, beats]) => {
      const note = { index, beats, flatIndex }
      flatIndex += 1
      return note
    })
  )
  return { ...def, lines, notes: lines.flat() }
})

// Deterministic confetti so SSR and hydration always agree.
const CONFETTI_COLORS = ['#FF6B6B', '#FFA94D', '#FFD43B', '#51CF66', '#20C997', '#4DABF7', '#9775FA', '#F783AC']
const confetti = Array.from({ length: 46 }, (_, i) => {
  const w = 7 + ((i * 5) % 6)
  const h = i % 4 === 0 ? w : 10 + ((i * 3) % 8)
  return {
    id: i,
    style: {
      '--x': `${(i * 29 + 7) % 100}%`,
      '--w': `${w}px`,
      '--h': `${h}px`,
      '--r': i % 3 === 0 ? '50%' : i % 3 === 1 ? '2px' : '1px',
      '--c': CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      '--drift': `${((i * 17) % 120) - 60}px`,
      '--spin': `${180 + ((i * 97) % 540)}deg`,
      '--delay': `${((i * 11) % 9) * 0.045}s`,
      '--dur': `${1.55 + ((i * 7) % 8) * 0.1}s`
    }
  }
})

// ---------------------------------------------------------------- state

const currentSongId = ref('twinkle')
const mode = ref('free') // 'free' | 'listen' | 'follow'
const completed = ref(false)
const muted = ref(false)
const currentTimbreId = ref('piano')
const playIndex = ref(-1)
const followIndex = ref(0)
const nudge = ref(false)
const nudgeTick = ref(0)
const celebrating = ref(false)
const pressedCounts = ref(new Array(8).fill(0))
const isFullscreen = ref(false)
const stageRef = ref(null)

let runToken = 0
let listenTimer = null
let nudgeTimer = null
let partyTimer = null
let savedScrollY = 0
let prevBodyOverflow = ''
let nativeFullscreen = false

const currentSong = computed(() => library.find((song) => song.id === currentSongId.value) || library[0])
const currentSongName = computed(() => t(`kidsPiano.songs.${currentSong.value.id}`))
const currentTimbre = computed(() => TIMBRES.find((timbre) => timbre.id === currentTimbreId.value) || TIMBRES[0])
const totalNotes = computed(() => currentSong.value.notes.length)

const keys = computed(() =>
  KEY_PALETTE.map((palette, index) => {
    const label = t(`kidsPiano.${SOLFEGE_KEYS[index]}`)
    const high = index === 7
    return {
      index,
      degree: DEGREES[index],
      pcKey: String(index + 1),
      high,
      label,
      style: {
        '--key-light': palette.light,
        '--key': palette.base,
        '--key-dark': palette.dark,
        '--key-lip': palette.lip,
        '--key-soft': palette.soft,
        '--key-ink': palette.ink
      },
      aria: high
        ? t('kidsPiano.highKeyAria')
        : t('kidsPiano.keyAria', { number: DEGREES[index], solfege: label })
    }
  })
)

const targetIndex = computed(() => {
  const song = currentSong.value
  if (mode.value === 'follow' && !completed.value) {
    return song.notes[followIndex.value]?.index ?? -1
  }
  if (mode.value === 'listen' && playIndex.value >= 0) {
    return song.notes[playIndex.value]?.index ?? -1
  }
  return -1
})

const progressValue = computed(() => {
  const total = totalNotes.value
  if (completed.value) return total
  if (mode.value === 'follow') return Math.min(total, followIndex.value)
  if (mode.value === 'listen') return Math.min(total, Math.max(0, playIndex.value + 1))
  return 0
})

const progressPercent = computed(() => {
  if (!totalNotes.value) return 0
  return Math.round((progressValue.value / totalNotes.value) * 100)
})

const progressLabel = computed(() => {
  const total = totalNotes.value
  if (completed.value) return t('kidsPiano.progress', { done: total, total })
  if (mode.value === 'follow') {
    return t('kidsPiano.progress', { done: Math.min(total, followIndex.value + 1), total })
  }
  return t('kidsPiano.progress', { done: progressValue.value, total })
})

const statusIcon = computed(() => {
  if (completed.value) return '🎉'
  if (mode.value === 'follow') return '👆'
  if (mode.value === 'listen') return '🎵'
  return '🎹'
})

const statusTitle = computed(() => {
  if (completed.value) return t('kidsPiano.doneTitle')
  if (mode.value === 'listen') return t('kidsPiano.playing', { song: currentSongName.value })
  if (mode.value === 'follow') return t('kidsPiano.yourTurn', { song: currentSongName.value })
  return currentSongName.value
})

const statusHint = computed(() => {
  if (completed.value) return t('kidsPiano.doneText', { song: currentSongName.value })
  if (mode.value === 'follow') return nudge.value ? t('kidsPiano.followWrong') : t('kidsPiano.followHint')
  if (mode.value === 'listen') return t('kidsPiano.listenHint')
  return t('kidsPiano.freeHint')
})

function noteStyle(noteIndex) {
  const p = KEY_PALETTE[noteIndex]
  return { '--note-color': p.base, '--note-ink': p.ink, '--note-lip': p.lip }
}

function sheetNoteClass(flatIndex) {
  if (mode.value === 'follow' && !completed.value) {
    if (flatIndex === followIndex.value) return 'is-active'
    if (flatIndex < followIndex.value) return 'is-done'
  }
  if (mode.value === 'listen' && playIndex.value >= 0) {
    if (flatIndex === playIndex.value) return 'is-active'
    if (flatIndex < playIndex.value) return 'is-done'
  }
  return ''
}

// ---------------------------------------------------------------- audio

let audioCtx = null
let masterGain = null
let noiseBuffer = null

function ensureAudio() {
  if (typeof window === 'undefined') return null
  if (audioCtx) {
    if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {})
    return audioCtx
  }
  const Ctor = window.AudioContext || window.webkitAudioContext
  if (!Ctor) return null
  try {
    try {
      audioCtx = new Ctor({ latencyHint: 'interactive' })
    } catch {
      audioCtx = new Ctor()
    }
    masterGain = audioCtx.createGain()
    masterGain.gain.value = muted.value ? 0 : 0.82

    const compressor = audioCtx.createDynamicsCompressor()
    compressor.threshold.value = -14
    compressor.knee.value = 20
    compressor.ratio.value = 3.5
    compressor.attack.value = 0.005
    compressor.release.value = 0.24

    // A short, soft room tail glues repeated notes together so the instrument
    // does not sound dry and synthetic on phone speakers.
    const reverb = audioCtx.createConvolver()
    const irLength = Math.floor(audioCtx.sampleRate * 0.72)
    const ir = audioCtx.createBuffer(2, irLength, audioCtx.sampleRate)
    for (let ch = 0; ch < 2; ch += 1) {
      const data = ir.getChannelData(ch)
      let smooth = 0
      for (let i = 0; i < irLength; i += 1) {
        smooth = smooth * 0.74 + (Math.random() * 2 - 1) * 0.26
        data[i] = smooth * Math.pow(1 - i / irLength, 2.7)
      }
    }
    reverb.buffer = ir
    const wetGain = audioCtx.createGain()
    wetGain.gain.value = 0.12
    masterGain.connect(compressor)
    masterGain.connect(reverb)
    reverb.connect(wetGain)
    wetGain.connect(compressor)
    compressor.connect(audioCtx.destination)

    // A short felt-hammer noise burst gives each note a soft, natural onset.
    const length = Math.floor(audioCtx.sampleRate * 0.1)
    noiseBuffer = audioCtx.createBuffer(1, length, audioCtx.sampleRate)
    const data = noiseBuffer.getChannelData(0)
    for (let i = 0; i < length; i += 1) {
      const decay = 1 - i / length
      data[i] = (Math.random() * 2 - 1) * decay * decay * decay
    }
    if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {})
    return audioCtx
  } catch {
    audioCtx = null
    masterGain = null
    noiseBuffer = null
    return null
  }
}

const activeVoices = new Map()

function playNote(noteIndex, options = {}) {
  if (muted.value) return
  const freq = FREQUENCIES[noteIndex]
  if (!freq) return
  const ctx = ensureAudio()
  if (!ctx || !masterGain) return

  const timbre = currentTimbre.value
  const start = ctx.currentTime + 0.004 + (options.delay || 0)
  const level = options.level ?? 1
  // Higher keys ring slightly shorter, like a real acoustic instrument.
  const pitchScale = timbre.pitchScale(noteIndex)
  const ring = Math.max(0.5, options.ring ?? options.duration ?? timbre.ringBase * pitchScale)
  const end = start + ring
  const fade = Math.min(0.22, ring * 0.2)

  // A re-struck key replaces the old string vibration instead of piling up.
  const previous = activeVoices.get(noteIndex)
  if (previous) previous.damp(start)

  const baseMix = timbre.baseMix * level
  const mix = ctx.createGain()
  mix.gain.setValueAtTime(baseMix, start)

  const bodyCfg = timbre.body
  const body = ctx.createBiquadFilter()
  body.type = 'lowpass'
  body.Q.value = bodyCfg.q
  body.frequency.setValueAtTime(Math.min(bodyCfg.startMax, Math.max(bodyCfg.startMin, freq * bodyCfg.startMult)), start)
  body.frequency.setTargetAtTime(Math.min(bodyCfg.endMax, Math.max(bodyCfg.endMin, freq * bodyCfg.endMult)), start, bodyCfg.tau)
  mix.connect(body)
  body.connect(masterGain)

  const oscillators = []
  for (const partial of timbre.partials) {
    const osc = ctx.createOscillator()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(freq * partial.ratio, start)
    osc.detune.setValueAtTime(partial.cents, start)

    const gain = ctx.createGain()
    const tau = partial.tau * pitchScale
    gain.gain.setValueAtTime(0, start)
    gain.gain.linearRampToValueAtTime(partial.gain, start + partial.attack)
    gain.gain.setTargetAtTime(0, start + partial.attack, tau)
    const fadeStart = end - fade
    if (fadeStart > start + partial.attack + 0.01) {
      const levelAtFade = partial.gain * Math.exp(-(fadeStart - start - partial.attack) / tau)
      gain.gain.setValueAtTime(levelAtFade, fadeStart)
      gain.gain.linearRampToValueAtTime(0, end)
    }

    osc.connect(gain)
    gain.connect(mix)
    osc.start(start)
    osc.stop(end + 0.03)
    oscillators.push(osc)
  }

  const noiseCfg = timbre.noise
  if (noiseBuffer && noiseCfg) {
    const src = ctx.createBufferSource()
    src.buffer = noiseBuffer
    const transient = ctx.createBiquadFilter()
    transient.type = noiseCfg.type
    transient.frequency.setValueAtTime(Math.min(noiseCfg.freqMax, Math.max(noiseCfg.freqMin, freq * noiseCfg.freqMult)), start)
    transient.Q.value = noiseCfg.q
    const transientGain = ctx.createGain()
    transientGain.gain.setValueAtTime(0, start)
    transientGain.gain.linearRampToValueAtTime(noiseCfg.gain * level, start + noiseCfg.attack)
    transientGain.gain.setTargetAtTime(0, start + noiseCfg.attack, noiseCfg.tau)
    src.connect(transient)
    transient.connect(transientGain)
    transientGain.connect(mix)
    src.start(start)
    src.stop(start + noiseCfg.length)
  }

  const voice = {
    damp(at) {
      const from = Math.max(ctx.currentTime, at)
      const stopAt = from + 0.08
      mix.gain.setValueAtTime(baseMix, from)
      mix.gain.linearRampToValueAtTime(0, stopAt)
      for (const osc of oscillators) {
        try {
          osc.stop(Math.min(end + 0.03, stopAt + 0.02))
        } catch {
          // ignore
        }
      }
    },
    end() {
      try {
        mix.disconnect()
        body.disconnect()
      } catch {
        // ignore
      }
    }
  }
  oscillators[0].addEventListener('ended', () => {
    if (activeVoices.get(noteIndex) === voice) activeVoices.delete(noteIndex)
    voice.end()
  }, { once: true })
  activeVoices.set(noteIndex, voice)
}

function playVictory(delay = 0.22) {
  ;[0, 2, 4, 7].forEach((noteIndex, i) => {
    playNote(noteIndex, { delay: delay + i * 0.13, ring: 2.1 - noteIndex * 0.015, level: 0.72 })
  })
}

function selectTimbre(id) {
  if (!TIMBRES.some((timbre) => timbre.id === id)) return
  currentTimbreId.value = id
  try {
    window.localStorage.setItem(TIMBRE_STORAGE_KEY, id)
  } catch {
    // Storage can be blocked in private mode; the timbre still changes.
  }
  // Play a short preview so children immediately hear the new sound.
  playNote(4, { ring: 1.8, level: 0.78 })
}

watch(muted, (isMuted) => {
  if (audioCtx && masterGain) {
    masterGain.gain.setTargetAtTime(isMuted ? 0 : 0.82, audioCtx.currentTime, 0.015)
  }
})

// ---------------------------------------------------------------- playback

function clearListenTimer() {
  if (listenTimer !== null) {
    clearTimeout(listenTimer)
    listenTimer = null
  }
}

function clearNudgeTimer() {
  if (nudgeTimer !== null) {
    clearTimeout(nudgeTimer)
    nudgeTimer = null
  }
}

function clearPartyTimer() {
  if (partyTimer !== null) {
    clearTimeout(partyTimer)
    partyTimer = null
  }
}

function enterFreePlay() {
  runToken += 1
  clearListenTimer()
  clearNudgeTimer()
  clearPartyTimer()
  mode.value = 'free'
  completed.value = false
  nudge.value = false
  playIndex.value = -1
  followIndex.value = 0
  celebrating.value = false
}

function selectSong(songId) {
  if (songId === currentSongId.value) {
    if (mode.value !== 'free' || completed.value) enterFreePlay()
    return
  }
  enterFreePlay()
  currentSongId.value = songId
}

function playDemoStep(index, token) {
  if (token !== runToken) return
  const song = currentSong.value
  const note = song.notes[index]
  if (!note) {
    enterFreePlay()
    return
  }
  playIndex.value = index
  const beatMs = 60000 / (song.tempo * LISTEN_SPEED)
  const noteMs = beatMs * note.beats
  playNote(note.index, {
    ring: Math.min(2.2, Math.max(1.35, (noteMs / 1000) * 2.05)),
    level: 0.8
  })
  // Leave a short gap between notes so repeated pitches read as separate hits.
  const holdMs = Math.max(170, noteMs - 45)
  listenTimer = setTimeout(() => {
    listenTimer = null
    if (token !== runToken) return
    if (index + 1 >= song.notes.length) {
      runToken += 1
      mode.value = 'free'
      playIndex.value = -1
      return
    }
    playDemoStep(index + 1, token)
  }, holdMs)
}

function toggleListen() {
  if (mode.value === 'listen') {
    enterFreePlay()
    return
  }
  clearListenTimer()
  clearNudgeTimer()
  clearPartyTimer()
  runToken += 1
  const token = runToken
  mode.value = 'listen'
  completed.value = false
  nudge.value = false
  followIndex.value = 0
  celebrating.value = false
  playIndex.value = 0
  playDemoStep(0, token)
}

function startFollow() {
  runToken += 1
  clearListenTimer()
  clearNudgeTimer()
  clearPartyTimer()
  mode.value = 'follow'
  completed.value = false
  nudge.value = false
  playIndex.value = -1
  followIndex.value = 0
  celebrating.value = false
}

function completeFollow() {
  completed.value = true
  nudge.value = false
  clearNudgeTimer()
  followIndex.value = totalNotes.value
  celebrating.value = true
  playVictory(0.22)
  clearPartyTimer()
  partyTimer = setTimeout(() => {
    partyTimer = null
    celebrating.value = false
  }, 2900)
}

function showNudge() {
  nudge.value = true
  nudgeTick.value += 1
  clearNudgeTimer()
  nudgeTimer = setTimeout(() => {
    nudgeTimer = null
    nudge.value = false
  }, 1100)
}

function triggerUserNote(noteIndex) {
  playNote(noteIndex)
  if (mode.value !== 'follow' || completed.value) return
  const song = currentSong.value
  const expected = song.notes[followIndex.value]
  if (!expected) return
  if (noteIndex === expected.index) {
    nudge.value = false
    clearNudgeTimer()
    followIndex.value += 1
    if (followIndex.value >= song.notes.length) completeFollow()
  } else {
    showNudge()
  }
}

// ---------------------------------------------------------------- input

const CODE_TO_NOTE = {
  Digit1: 0, Digit2: 1, Digit3: 2, Digit4: 3, Digit5: 4, Digit6: 5, Digit7: 6, Digit8: 7,
  Numpad1: 0, Numpad2: 1, Numpad3: 2, Numpad4: 3, Numpad5: 4, Numpad6: 5, Numpad7: 6, Numpad8: 7,
  KeyA: 0, KeyS: 1, KeyD: 2, KeyF: 3, KeyG: 4, KeyH: 5, KeyJ: 6, KeyK: 7
}
const pointerNotes = new Map()
const heldKeys = new Map()

function pressVisual(noteIndex) {
  const next = pressedCounts.value.slice()
  next[noteIndex] += 1
  pressedCounts.value = next
}

function releaseVisual(noteIndex) {
  const next = pressedCounts.value.slice()
  next[noteIndex] = Math.max(0, next[noteIndex] - 1)
  pressedCounts.value = next
}

function onKeyPointerDown(noteIndex, event) {
  if (event.pointerType === 'mouse' && event.button !== 0) return
  event.preventDefault()
  if (pointerNotes.has(event.pointerId)) return
  pointerNotes.set(event.pointerId, noteIndex)
  pressVisual(noteIndex)
  triggerUserNote(noteIndex)
}

// detail === 0 comes from keyboard activation or assistive tech, not from a
// pointer press (which already played on pointerdown).
function onKeyClick(noteIndex, event) {
  if (event.detail !== 0) return
  pressVisual(noteIndex)
  triggerUserNote(noteIndex)
  setTimeout(() => releaseVisual(noteIndex), 150)
}

function onPointerRelease(event) {
  const noteIndex = pointerNotes.get(event.pointerId)
  if (noteIndex === undefined) return
  pointerNotes.delete(event.pointerId)
  releaseVisual(noteIndex)
}

function onWindowKeyDown(event) {
  if (event.key === 'Escape' && isFullscreen.value && !document.fullscreenElement) {
    exitFullscreen()
    return
  }
  if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return
  const target = event.target
  if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT' || target.isContentEditable)) return
  const noteIndex = CODE_TO_NOTE[event.code]
  if (noteIndex === undefined || heldKeys.has(event.code)) return
  event.preventDefault()
  heldKeys.set(event.code, noteIndex)
  pressVisual(noteIndex)
  triggerUserNote(noteIndex)
}

function onWindowKeyUp(event) {
  const noteIndex = heldKeys.get(event.code)
  if (noteIndex === undefined) return
  heldKeys.delete(event.code)
  releaseVisual(noteIndex)
}

function releaseAllHeld() {
  pointerNotes.forEach((noteIndex) => releaseVisual(noteIndex))
  pointerNotes.clear()
  heldKeys.forEach((noteIndex) => releaseVisual(noteIndex))
  heldKeys.clear()
}

function onVisibilityChange() {
  if (!document.hidden) return
  releaseAllHeld()
  if (mode.value === 'listen') enterFreePlay()
}

// ---------------------------------------------------------------- fullscreen

// Mobile "phone becomes a piano" mode: lift the stage into the top layer with
// the Fullscreen API when available, and fall back to a fixed viewport overlay
// (iOS Safari has no element fullscreen) via Teleport to <body>.
async function enterFullscreen() {
  if (typeof window === 'undefined' || isFullscreen.value) return
  savedScrollY = window.scrollY
  prevBodyOverflow = document.body.style.overflow
  isFullscreen.value = true
  document.body.style.overflow = 'hidden'
  await nextTick()
  if (!isFullscreen.value) return
  const el = stageRef.value
  if (el && typeof el.requestFullscreen === 'function' && !document.fullscreenElement) {
    try {
      await el.requestFullscreen({ navigationUI: 'hide' })
      nativeFullscreen = document.fullscreenElement === el
    } catch {
      nativeFullscreen = false
    }
  }
  if (!isFullscreen.value) {
    if (document.fullscreenElement === el) document.exitFullscreen().catch(() => {})
    return
  }
  if (nativeFullscreen && window.screen?.orientation?.lock) {
    try {
      await window.screen.orientation.lock('landscape')
    } catch {
      // Locking needs a real fullscreen session; the overlay still works.
    }
  }
}

function finishExitFullscreen() {
  if (!isFullscreen.value) return
  isFullscreen.value = false
  nativeFullscreen = false
  document.body.style.overflow = prevBodyOverflow
  try {
    window.screen?.orientation?.unlock?.()
  } catch {
    // ignore
  }
  nextTick(() => window.scrollTo(0, savedScrollY))
}

function exitFullscreen() {
  const el = stageRef.value
  if (document.fullscreenElement && document.fullscreenElement === el) {
    document.exitFullscreen().catch(() => {}).finally(finishExitFullscreen)
    return
  }
  finishExitFullscreen()
}

function toggleFullscreen() {
  if (isFullscreen.value) exitFullscreen()
  else enterFullscreen()
}

function onFullscreenChange() {
  const el = stageRef.value
  if (document.fullscreenElement && document.fullscreenElement === el) {
    nativeFullscreen = true
    return
  }
  if (nativeFullscreen) finishExitFullscreen()
}

onMounted(() => {
  try {
    const savedTimbre = window.localStorage.getItem(TIMBRE_STORAGE_KEY)
    if (TIMBRES.some((timbre) => timbre.id === savedTimbre)) currentTimbreId.value = savedTimbre
  } catch {
    // Ignore blocked storage; the default piano timbre still works.
  }
  window.addEventListener('pointerup', onPointerRelease)
  window.addEventListener('pointercancel', onPointerRelease)
  window.addEventListener('keydown', onWindowKeyDown)
  window.addEventListener('keyup', onWindowKeyUp)
  window.addEventListener('blur', releaseAllHeld)
  document.addEventListener('visibilitychange', onVisibilityChange)
  document.addEventListener('fullscreenchange', onFullscreenChange)
})

onBeforeUnmount(() => {
  window.removeEventListener('pointerup', onPointerRelease)
  window.removeEventListener('pointercancel', onPointerRelease)
  window.removeEventListener('keydown', onWindowKeyDown)
  window.removeEventListener('keyup', onWindowKeyUp)
  window.removeEventListener('blur', releaseAllHeld)
  document.removeEventListener('visibilitychange', onVisibilityChange)
  document.removeEventListener('fullscreenchange', onFullscreenChange)
  if (isFullscreen.value) {
    if (document.fullscreenElement === stageRef.value) document.exitFullscreen().catch(() => {})
    document.body.style.overflow = prevBodyOverflow
    isFullscreen.value = false
  }
  runToken += 1
  clearListenTimer()
  clearNudgeTimer()
  clearPartyTimer()
  pointerNotes.clear()
  heldKeys.clear()
  activeVoices.clear()
  if (audioCtx) {
    try {
      audioCtx.close()
    } catch {
      // ignore
    }
    audioCtx = null
    masterGain = null
    noiseBuffer = null
  }
})
</script>

<style scoped>
.kids-piano {
  margin-inline: -4px;
}

.piano-stage {
  --stage-bg-1: #fff8e8;
  --stage-bg-2: #ffead4;
  --stage-bg-3: #ffe4ef;
  --stage-ink: #2b193d;
  --stage-muted: #7a6078;
  --surface: rgba(255, 255, 255, 0.78);
  --surface-solid: #fffdf7;
  --surface-border: rgba(255, 255, 255, 0.9);
  --line: rgba(88, 55, 90, 0.13);
  --stage-dots: rgba(120, 82, 128, 0.17);
  --stage-glow: rgba(255, 184, 77, 0.32);
  --track: rgba(88, 55, 90, 0.13);
  --focus-ring: #2b193d;
  --stage-shadow: 0 30px 60px -36px rgba(76, 39, 84, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.85);

  position: relative;
  isolation: isolate;
  overflow: hidden;
  border-radius: 32px;
  border: 1.5px solid rgba(255, 255, 255, 0.85);
  background: linear-gradient(140deg, var(--stage-bg-1) 0%, var(--stage-bg-2) 52%, var(--stage-bg-3) 100%);
  box-shadow: var(--stage-shadow);
  padding: 12px 10px 14px;
  color: var(--stage-ink);
}

.piano-stage::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  background-image: radial-gradient(circle at 1px 1px, var(--stage-dots) 1.3px, transparent 0);
  background-size: 18px 18px;
  -webkit-mask-image: linear-gradient(to bottom, rgba(0, 0, 0, 0.85), transparent 58%);
  mask-image: linear-gradient(to bottom, rgba(0, 0, 0, 0.85), transparent 58%);
}

.piano-stage::after {
  content: '';
  position: absolute;
  top: -150px;
  right: -110px;
  z-index: 0;
  width: 340px;
  height: 340px;
  border-radius: 999px;
  pointer-events: none;
  background: radial-gradient(circle, var(--stage-glow), transparent 66%);
}

.stage-inner {
  position: relative;
  z-index: 1;
}

.stage-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding-inline: 4px;
}

.stage-eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin: 0;
  font-family: 'DM Mono', ui-monospace, monospace;
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--stage-muted);
}

.eyebrow-dots {
  display: inline-flex;
  gap: 3px;
}

.eyebrow-dots i {
  display: block;
  width: 6px;
  height: 6px;
  border-radius: 999px;
  background: #ff6b6b;
}

.eyebrow-dots i:nth-child(2) { background: #ffa94d; }
.eyebrow-dots i:nth-child(3) { background: #ffd43b; }
.eyebrow-dots i:nth-child(4) { background: #51cf66; }
.eyebrow-dots i:nth-child(5) { background: #4dabf7; }

.stage-tools {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  flex: none;
}

.sound-toggle,
.fullscreen-toggle {
  display: grid;
  place-items: center;
  flex: none;
  width: 40px;
  height: 40px;
  border-radius: 999px;
  border: 2px solid var(--surface-border);
  background: var(--surface);
  color: var(--stage-ink);
  box-shadow: 0 6px 14px -10px rgba(40, 20, 50, 0.5);
  cursor: pointer;
  transition: transform 0.16s ease, background 0.16s ease, color 0.16s ease;
  -webkit-tap-highlight-color: transparent;
}

.fullscreen-toggle {
  display: none;
}

.sound-toggle:hover,
.fullscreen-toggle:hover {
  transform: translateY(-1px) scale(1.04);
}

.sound-toggle:active,
.fullscreen-toggle:active {
  transform: scale(0.95);
}

.sound-toggle.is-off {
  color: var(--stage-muted);
}

.sound-toggle:focus-visible,
.fullscreen-toggle:focus-visible,
.song-chip:focus-visible,
.timbre-chip:focus-visible,
.action-btn:focus-visible {
  outline: 3px solid var(--focus-ring);
  outline-offset: 2px;
}

/* Phones and touch screens get a one-tap full-screen piano mode. */
@media (hover: none) and (pointer: coarse), (max-width: 767px) {
  .fullscreen-toggle {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    width: auto;
    padding-inline: 12px;
  }
}

.fullscreen-label {
  font-family: 'Bricolage Grotesque', 'Instrument Sans', ui-sans-serif, sans-serif;
  font-size: 0.78rem;
  font-weight: 700;
  line-height: 1;
  white-space: nowrap;
}

.song-track {
  display: flex;
  gap: 8px;
  margin: 8px -2px 0;
  padding: 2px 2px 6px;
  overflow-x: auto;
  scroll-snap-type: x proximity;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: none;
}

.song-track::-webkit-scrollbar {
  display: none;
}

.song-chip {
  display: flex;
  flex: 0 0 142px;
  flex-direction: column;
  align-items: flex-start;
  gap: 6px;
  min-height: 82px;
  padding: 10px 11px;
  border: 2px solid var(--surface-border);
  border-radius: 18px;
  background: var(--surface);
  color: var(--stage-ink);
  text-align: start;
  box-shadow: 0 8px 16px -14px rgba(40, 20, 50, 0.5);
  cursor: pointer;
  scroll-snap-align: start;
  transition: transform 0.16s ease, background 0.16s ease, border-color 0.16s ease, box-shadow 0.16s ease;
  -webkit-tap-highlight-color: transparent;
}

.song-chip:hover {
  transform: translateY(-1px);
  border-color: var(--chip-color);
}

.song-chip:active {
  transform: translateY(0) scale(0.98);
}

.song-chip.is-active {
  border-color: var(--chip-color);
  background: var(--chip-soft);
  color: #251733;
  transform: translateY(-1px);
  box-shadow: 0 12px 20px -14px var(--chip-color), inset 0 0 0 1px rgba(255, 255, 255, 0.7);
}

.song-icon {
  display: grid;
  place-items: center;
  flex: none;
  width: 31px;
  height: 31px;
  border-radius: 999px;
  background: var(--chip-color);
  font-size: 16px;
  line-height: 1;
  box-shadow: inset 0 0 0 2px rgba(255, 255, 255, 0.35), 0 4px 8px -4px rgba(0, 0, 0, 0.4);
  transition: transform 0.18s ease;
}

.song-chip.is-active .song-icon {
  transform: rotate(-5deg) scale(1.06);
}

.song-name {
  display: -webkit-box;
  width: 100%;
  overflow: hidden;
  font-family: 'Bricolage Grotesque', 'Instrument Sans', ui-sans-serif, sans-serif;
  font-size: 0.8rem;
  font-weight: 700;
  line-height: 1.22;
  letter-spacing: -0.01em;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

/* status strip ------------------------------------------------ */

.status-strip {
  display: flex;
  align-items: center;
  gap: 11px;
  min-height: 72px;
  margin-top: 10px;
  padding: 11px 13px;
  border: 1.5px solid var(--surface-border);
  border-radius: 20px;
  background: var(--surface);
  color: var(--stage-ink);
  box-shadow: 0 12px 26px -24px rgba(50, 20, 60, 0.6);
  -webkit-backdrop-filter: blur(8px);
  backdrop-filter: blur(8px);
  transition: background 0.25s ease, border-color 0.25s ease;
}

.status-strip.is-done {
  --stage-ink: #3b1f4a;
  --stage-muted: #6f4d68;
  border-color: #ffd166;
  background: linear-gradient(135deg, #fff7d6 0%, #fff0de 45%, #ffe6f0 100%);
  box-shadow: 0 14px 28px -22px rgba(204, 132, 0, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.9);
}

.status-icon {
  display: grid;
  place-items: center;
  flex: none;
  width: 42px;
  height: 42px;
  border-radius: 14px;
  background: var(--song-soft);
  font-size: 21px;
  line-height: 1;
  box-shadow: inset 0 0 0 2px rgba(255, 255, 255, 0.65), 0 5px 12px -7px rgba(0, 0, 0, 0.35);
  transition: background 0.25s ease;
}

.status-strip.is-done .status-icon {
  background: #ffe08a;
}

.status-title {
  margin: 0;
  overflow-wrap: anywhere;
  font-family: 'Bricolage Grotesque', 'Instrument Sans', ui-sans-serif, sans-serif;
  font-size: 0.94rem;
  font-weight: 700;
  line-height: 1.25;
  letter-spacing: -0.01em;
  color: var(--stage-ink);
}

.status-count {
  flex: none;
  padding-top: 1px;
  font-family: 'DM Mono', ui-monospace, monospace;
  font-size: 11px;
  font-weight: 500;
  line-height: 1.4;
  color: var(--stage-muted);
  white-space: nowrap;
}

.status-hint {
  margin: 2px 0 0;
  font-size: 0.79rem;
  line-height: 1.4;
  color: var(--stage-muted);
}

.status-hint.is-nudge {
  color: #b93a0b;
  font-weight: 600;
  animation: hint-shake 0.36s ease;
}

.progress-track {
  height: 8px;
  margin-top: 8px;
  overflow: hidden;
  border-radius: 999px;
  background: var(--track);
}

.progress-fill {
  display: block;
  height: 100%;
  min-width: 0;
  border-radius: 999px;
  background: linear-gradient(90deg, var(--song-color), var(--song-color));
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.35);
  transition: width 0.18s ease;
}

.stars {
  display: flex;
  gap: 4px;
  margin-top: 5px;
  color: #ffb703;
  font-size: 18px;
  line-height: 1;
  text-shadow: 0 2px 0 rgba(180, 110, 0, 0.25);
}

.stars span {
  display: inline-block;
  animation: star-pop 0.5s cubic-bezier(0.2, 1.6, 0.4, 1) both;
}

.stars span:nth-child(2) { animation-delay: 0.13s; }
.stars span:nth-child(3) { animation-delay: 0.26s; }

/* timbres ---------------------------------------------------- */

.timbre-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 10px;
  min-width: 0;
}

.timbre-label {
  flex: none;
  font-family: 'DM Mono', ui-monospace, monospace;
  font-size: 10px;
  font-weight: 600;
  line-height: 1;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--stage-muted);
  white-space: nowrap;
}

.timbre-options {
  display: flex;
  flex: 1 1 auto;
  gap: 6px;
  min-width: 0;
  padding: 2px 2px 4px;
  overflow-x: auto;
  scroll-snap-type: x proximity;
  scrollbar-width: none;
  -webkit-overflow-scrolling: touch;
}

.timbre-options::-webkit-scrollbar {
  display: none;
}

.timbre-chip {
  display: inline-flex;
  flex: 0 0 auto;
  align-items: center;
  gap: 5px;
  min-height: 34px;
  padding: 4px 10px 4px 8px;
  border: 1.5px solid var(--surface-border);
  border-radius: 999px;
  background: var(--surface);
  color: var(--stage-ink);
  font-family: 'Bricolage Grotesque', 'Instrument Sans', ui-sans-serif, sans-serif;
  font-size: 0.78rem;
  font-weight: 700;
  line-height: 1;
  white-space: nowrap;
  box-shadow: 0 5px 12px -10px rgba(40, 20, 50, 0.55);
  cursor: pointer;
  scroll-snap-align: start;
  transition: transform 0.15s ease, background 0.15s ease, border-color 0.15s ease, color 0.15s ease, box-shadow 0.15s ease;
  -webkit-tap-highlight-color: transparent;
}

.timbre-chip:hover {
  transform: translateY(-1px);
}

.timbre-chip:active {
  transform: translateY(1px) scale(0.98);
}

.timbre-chip.is-active {
  border-color: var(--timbre-color);
  background: var(--timbre-color);
  color: #ffffff;
  box-shadow: 0 6px 14px -10px var(--timbre-color), inset 0 2px 0 rgba(255, 255, 255, 0.18);
}

.timbre-icon {
  font-size: 0.86rem;
  line-height: 1;
  pointer-events: none;
}

/* keyboard --------------------------------------------------- */

.keyboard {
  display: flex;
  gap: 3px;
  margin-top: 12px;
  padding: 5px;
  border-radius: 22px;
  background: linear-gradient(180deg, #3a2445 0%, #24142e 100%);
  box-shadow: inset 0 4px 10px rgba(0, 0, 0, 0.5), inset 0 -3px 0 rgba(255, 255, 255, 0.08), 0 18px 28px -20px rgba(38, 16, 46, 0.8);
}

.piano-key {
  position: relative;
  display: flex;
  flex: 1 1 0;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 3px;
  min-width: 0;
  height: 158px;
  padding: 14px 1px 10px;
  border: 0;
  border-radius: 12px;
  background: linear-gradient(180deg, var(--key-light) 0%, var(--key) 28%, var(--key) 70%, var(--key-dark) 100%);
  color: var(--key-ink);
  cursor: pointer;
  touch-action: none;
  user-select: none;
  -webkit-user-select: none;
  -webkit-touch-callout: none;
  -webkit-tap-highlight-color: transparent;
  box-shadow: 0 7px 0 var(--key-lip), 0 12px 18px -8px rgba(0, 0, 0, 0.55), inset 0 2px 0 rgba(255, 255, 255, 0.55), inset 0 -4px 6px rgba(0, 0, 0, 0.08);
  transition: transform 0.09s ease, box-shadow 0.12s ease, filter 0.12s ease;
  transform: translateY(0);
  outline: none;
}

.piano-key::before {
  content: '';
  position: absolute;
  top: 5px;
  right: 5px;
  left: 5px;
  height: 28%;
  border-radius: 999px;
  pointer-events: none;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.5), rgba(255, 255, 255, 0));
}

.piano-key:hover {
  filter: brightness(1.04) saturate(1.03);
}

.piano-key:focus-visible {
  z-index: 3;
  outline: 3px solid #ffffff;
  outline-offset: 3px;
}

.key-pc {
  display: none;
  position: absolute;
  top: 7px;
  left: 7px;
  z-index: 1;
  align-items: center;
  justify-content: center;
  min-width: 20px;
  height: 20px;
  padding: 0 5px;
  border-radius: 6px;
  background: rgba(34, 20, 45, 0.72);
  color: #ffffff;
  font-family: 'DM Mono', ui-monospace, monospace;
  font-size: 11px;
  font-weight: 600;
  line-height: 1;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.28), 0 2px 0 rgba(0, 0, 0, 0.24);
  pointer-events: none;
}

@media (hover: hover) and (pointer: fine) {
  .key-pc {
    display: inline-flex;
  }
}

.key-number {
  position: relative;
  display: inline-block;
  font-family: 'Bricolage Grotesque', 'Instrument Sans', ui-sans-serif, sans-serif;
  font-size: clamp(1.55rem, 5.8vw, 2.5rem);
  font-weight: 800;
  line-height: 1;
  letter-spacing: -0.03em;
  pointer-events: none;
}

.key-number.has-octave::after,
.sheet-num.has-octave::after,
.legend-num::after {
  content: '';
  position: absolute;
  top: -0.3em;
  left: 50%;
  width: 0.17em;
  height: 0.17em;
  border-radius: 999px;
  background: currentColor;
  transform: translateX(-50%);
}

.key-solfege {
  max-width: 100%;
  overflow: hidden;
  font-family: 'Bricolage Grotesque', 'Instrument Sans', ui-sans-serif, sans-serif;
  font-size: clamp(0.5rem, 1.6vw, 0.78rem);
  font-weight: 700;
  line-height: 1.1;
  letter-spacing: -0.01em;
  text-align: center;
  text-overflow: ellipsis;
  white-space: nowrap;
  pointer-events: none;
}

.piano-key.is-pressed {
  transform: translateY(6px) scale(0.985);
  box-shadow: 0 1px 0 var(--key-lip), 0 5px 10px -6px rgba(0, 0, 0, 0.5), inset 0 2px 0 rgba(255, 255, 255, 0.45);
  filter: brightness(1.07) saturate(1.08);
}

.piano-key.is-lit {
  z-index: 2;
  transform: translateY(-4px);
  animation: lit-pulse 0.95s ease-in-out infinite alternate;
}

.piano-key.is-lit.is-pressed {
  animation: none;
  transform: translateY(6px) scale(0.985);
}

.piano-key.is-target {
  z-index: 2;
  animation: target-pulse 0.72s ease-in-out infinite alternate;
}

.piano-key.is-target.is-pressed {
  animation: none;
  transform: translateY(6px) scale(0.985);
  box-shadow: 0 1px 0 var(--key-lip), 0 5px 10px -6px rgba(0, 0, 0, 0.5), inset 0 2px 0 rgba(255, 255, 255, 0.45);
}

@keyframes lit-pulse {
  from {
    box-shadow: 0 0 0 3px #fff, 0 0 0 6px var(--key), 0 0 18px 3px var(--key), 0 11px 0 var(--key-lip), 0 18px 24px -12px rgba(0, 0, 0, 0.5);
  }
  to {
    box-shadow: 0 0 0 3px #fff, 0 0 0 8px var(--key), 0 0 32px 10px var(--key), 0 11px 0 var(--key-lip), 0 18px 24px -12px rgba(0, 0, 0, 0.5);
  }
}

@keyframes target-pulse {
  from {
    transform: translateY(0);
    box-shadow: 0 0 0 3px #fff, 0 0 0 6px var(--key), 0 0 20px 3px var(--key), 0 8px 0 var(--key-lip), 0 14px 20px -8px rgba(0, 0, 0, 0.5);
  }
  to {
    transform: translateY(-5px);
    box-shadow: 0 0 0 3px #fff, 0 0 0 9px var(--key), 0 0 38px 12px var(--key), 0 13px 0 var(--key-lip), 0 22px 28px -10px rgba(0, 0, 0, 0.5);
  }
}

/* controls --------------------------------------------------- */

.controls {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 15px;
}

.action-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-height: 48px;
  padding: 0 14px;
  border: 0;
  border-radius: 16px;
  font-family: 'Bricolage Grotesque', 'Instrument Sans', ui-sans-serif, sans-serif;
  font-size: 0.88rem;
  font-weight: 700;
  line-height: 1.1;
  white-space: nowrap;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  transition: transform 0.12s ease, box-shadow 0.12s ease, filter 0.12s ease;
}

.action-btn svg {
  flex: none;
}

.action-btn:hover {
  filter: brightness(1.06);
  transform: translateY(-1px);
}

.action-btn:active {
  transform: translateY(3px) scale(0.99);
}

.action-listen {
  flex: 1 1 0;
  background: linear-gradient(180deg, #5b5cf0 0%, #4338ca 100%);
  color: #ffffff;
  box-shadow: 0 5px 0 #2b2494, 0 14px 22px -14px rgba(67, 56, 202, 0.9);
}

.action-listen.is-active {
  transform: translateY(3px);
  background: linear-gradient(180deg, #3b32b4 0%, #2b2494 100%);
  box-shadow: 0 2px 0 #1c176a, inset 0 2px 4px rgba(0, 0, 0, 0.22);
}

.action-listen:active {
  transform: translateY(3px);
  box-shadow: 0 2px 0 #2b2494;
}

.action-follow {
  flex: 1.15 1 0;
  background: linear-gradient(180deg, #f26a1b 0%, #c2410c 100%);
  color: #ffffff;
  box-shadow: 0 5px 0 #8b2c06, 0 14px 22px -14px rgba(194, 65, 12, 0.9);
}

.action-follow.is-active {
  transform: translateY(3px);
  background: linear-gradient(180deg, #c95614 0%, #9d3409 100%);
  box-shadow: 0 2px 0 #6f2405, inset 0 2px 4px rgba(0, 0, 0, 0.22);
}

.action-follow:active {
  transform: translateY(3px);
  box-shadow: 0 2px 0 #8b2c06;
}

.action-free {
  flex: 0 1 auto;
  border: 2px solid var(--surface-border);
  background: var(--surface);
  color: var(--stage-ink);
  box-shadow: 0 4px 0 rgba(72, 45, 85, 0.16);
}

.action-free:active {
  transform: translateY(2px);
  box-shadow: 0 2px 0 rgba(72, 45, 85, 0.16);
}

.keyboard-hint {
  margin: 8px 0 0;
  text-align: center;
  font-family: 'DM Mono', ui-monospace, monospace;
  font-size: 10.5px;
  line-height: 1.4;
  letter-spacing: 0.02em;
  color: var(--stage-muted);
}

/* sheet ------------------------------------------------------ */

.sheet-card {
  margin-top: 14px;
  padding: 13px 13px 14px;
  border: 1.5px solid var(--surface-border);
  border-radius: 24px;
  background: var(--surface-solid);
  box-shadow: 0 18px 36px -30px rgba(40, 20, 50, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.7);
}

.sheet-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px 10px;
}

.sheet-badge {
  display: grid;
  place-items: center;
  flex: none;
  width: 34px;
  height: 34px;
  border: 2px solid rgba(255, 255, 255, 0.8);
  border-radius: 12px;
  background: var(--song-soft);
  color: #3b1f4a;
  font-size: 18px;
  font-weight: 800;
  line-height: 1;
  box-shadow: 0 4px 10px -6px rgba(0, 0, 0, 0.3);
}

.sheet-title {
  margin: 0;
  font-family: 'Bricolage Grotesque', 'Instrument Sans', ui-sans-serif, sans-serif;
  font-size: 0.95rem;
  font-weight: 700;
  line-height: 1.2;
  color: var(--stage-ink);
}

.sheet-sub {
  margin: 2px 0 0;
  overflow: hidden;
  font-size: 0.73rem;
  line-height: 1.3;
  color: var(--stage-muted);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.sheet-legend {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 5px 9px;
  border: 1px solid var(--line);
  border-radius: 999px;
  background: var(--surface);
  font-size: 11px;
  font-weight: 600;
  line-height: 1.2;
  color: var(--stage-muted);
  white-space: nowrap;
}

.legend-num {
  position: relative;
  display: inline-block;
  padding-top: 2px;
  font-family: 'Bricolage Grotesque', 'Instrument Sans', ui-sans-serif, sans-serif;
  font-size: 13px;
  font-weight: 800;
  line-height: 1.1;
  color: var(--stage-ink);
}

.sheet-paper {
  margin-top: 11px;
  padding: 5px 10px 7px;
  border: 1px dashed var(--line);
  border-radius: 16px;
  background: linear-gradient(180deg, rgba(255, 250, 235, 0.85), rgba(255, 246, 238, 0.55));
}

.sheet-line {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 3px;
  padding: 5px 1px;
  border-bottom: 1px dashed var(--line);
}

.sheet-line:last-child {
  border-bottom: 0;
  padding-bottom: 3px;
}

.sheet-note {
  display: inline-flex;
  align-items: center;
  gap: 1px;
  padding: 4px 4px 3px;
  border-radius: 10px;
  color: var(--stage-ink);
  font-family: 'Bricolage Grotesque', 'Instrument Sans', ui-sans-serif, sans-serif;
  font-size: 1.04rem;
  font-weight: 800;
  line-height: 1.15;
  letter-spacing: -0.02em;
  transition: background 0.16s ease, color 0.16s ease, transform 0.16s ease, opacity 0.16s ease, box-shadow 0.16s ease;
}

.sheet-note.is-done {
  opacity: 0.42;
}

.sheet-note.is-active {
  background: var(--note-color);
  color: var(--note-ink);
  box-shadow: 0 4px 0 var(--note-lip), 0 9px 14px -8px rgba(0, 0, 0, 0.35);
  transform: translateY(-2px) scale(1.06);
}

.sheet-num {
  position: relative;
  display: inline-block;
}

.sheet-dash {
  margin-left: -1px;
  font-weight: 600;
  opacity: 0.5;
}

.sheet-note.is-active .sheet-dash {
  opacity: 0.75;
}

/* confetti --------------------------------------------------- */

.confetti-layer {
  position: absolute;
  inset: 0;
  z-index: 5;
  overflow: hidden;
  border-radius: inherit;
  pointer-events: none;
}

.confetti-piece {
  position: absolute;
  top: -18px;
  left: var(--x);
  width: var(--w);
  height: var(--h);
  border-radius: var(--r);
  background: var(--c);
  opacity: 0;
  animation: confetti-fall var(--dur) cubic-bezier(0.18, 0.72, 0.4, 1) var(--delay) forwards;
}

@keyframes confetti-fall {
  0% {
    opacity: 0;
    transform: translate3d(0, -10px, 0) rotate(0deg);
  }
  8% {
    opacity: 1;
  }
  100% {
    opacity: 0;
    transform: translate3d(var(--drift), 900px, 0) rotate(var(--spin));
  }
}

@keyframes star-pop {
  from {
    opacity: 0;
    transform: scale(0.3) rotate(-18deg);
  }
  to {
    opacity: 1;
    transform: scale(1) rotate(0deg);
  }
}

@keyframes hint-shake {
  0%, 100% { transform: translateX(0); }
  25% { transform: translateX(-3px); }
  55% { transform: translateX(3px); }
  80% { transform: translateX(-2px); }
}

/* responsive ------------------------------------------------ */

@media (min-width: 480px) {
  .piano-stage {
    padding: 16px 16px 18px;
  }

  .keyboard {
    gap: 5px;
    padding: 7px;
    border-radius: 26px;
  }

  .piano-key {
    height: clamp(164px, 27vw, 196px);
    padding: 14px 2px 10px;
    border-radius: 15px;
  }

  .song-chip {
    flex-basis: 152px;
  }

  .sheet-card {
    padding: 15px 16px 16px;
  }
}

@media (min-width: 640px) {
  .kids-piano {
    margin-inline: 0;
  }

  .piano-stage {
    padding: 20px 20px 22px;
    border-radius: 36px;
  }

  .keyboard {
    gap: 7px;
    margin-top: 14px;
    padding: 9px;
    border-radius: 28px;
  }

  .piano-key {
    height: 200px;
    padding: 16px 2px 12px;
    border-radius: 18px;
  }

  .status-strip {
    margin-top: 12px;
    padding: 12px 15px;
  }

  .sheet-card {
    margin-top: 16px;
    padding: 16px 18px 18px;
  }

  .sheet-paper {
    margin-top: 13px;
    padding: 8px 14px 10px;
  }

  .sheet-line {
    gap: 6px 6px;
    padding: 7px 2px;
  }

  .sheet-note {
    padding: 4px 7px 3px;
    font-size: 1.13rem;
  }
}

@media (min-width: 900px) {
  .song-track {
    display: grid;
    grid-template-columns: repeat(6, minmax(0, 1fr));
    margin-inline: 0;
    padding-inline: 0;
    overflow-x: visible;
  }

  .song-chip {
    flex: none;
    width: auto;
    min-height: 86px;
  }

  .keyboard-hint {
    display: block;
  }
}

@media (max-width: 899px) and (hover: none) and (pointer: coarse) {
  .keyboard-hint {
    display: none;
  }
}

@media (max-width: 400px) {
  .action-btn {
    padding-inline: 10px;
    font-size: 0.82rem;
  }

  .stage-eyebrow {
    letter-spacing: 0.1em;
  }
}

/* Ultra-narrow phones: two rows of four keys keeps every target tappable. */
@media (max-width: 339px) {
  .keyboard {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 5px;
  }

  .piano-key {
    height: 112px;
  }
}

/* fullscreen piano ------------------------------------------ */

.piano-stage.is-fullscreen {
  position: fixed;
  inset: 0;
  z-index: 9999;
  display: flex;
  flex-direction: column;
  width: 100vw;
  width: 100dvw;
  height: 100vh;
  height: 100dvh;
  border: 0;
  border-radius: 0;
  padding: max(8px, env(safe-area-inset-top)) max(8px, env(safe-area-inset-right)) max(10px, env(safe-area-inset-bottom)) max(8px, env(safe-area-inset-left));
  overflow: hidden;
  overscroll-behavior: contain;
  box-shadow: none;
}

.piano-stage.is-fullscreen::before {
  -webkit-mask-image: linear-gradient(to bottom, rgba(0, 0, 0, 0.72), transparent 42%);
  mask-image: linear-gradient(to bottom, rgba(0, 0, 0, 0.72), transparent 42%);
}

.piano-stage.is-fullscreen .stage-inner {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  min-height: 0;
  height: 100%;
}

.piano-stage.is-fullscreen .stage-head {
  flex: none;
  padding-inline: 4px;
}

.piano-stage.is-fullscreen .stage-eyebrow {
  font-size: 10px;
}

.piano-stage.is-fullscreen .sound-toggle {
  width: 38px;
  height: 38px;
}

.piano-stage.is-fullscreen .fullscreen-toggle {
  width: auto;
  height: 38px;
  padding-inline: 12px;
}

.piano-stage.is-fullscreen .fullscreen-label {
  font-size: 0.76rem;
}

.piano-stage.is-fullscreen .song-track {
  flex: none;
  margin: 3px -2px 0;
  padding: 2px 2px 5px;
  gap: 6px;
}

.piano-stage.is-fullscreen .song-chip {
  flex: 0 0 auto;
  flex-direction: row;
  align-items: center;
  gap: 5px;
  min-height: 36px;
  padding: 4px 11px 4px 5px;
  border-radius: 999px;
}

.piano-stage.is-fullscreen .song-icon {
  width: 26px;
  height: 26px;
  font-size: 14px;
}

.piano-stage.is-fullscreen .song-name {
  display: block;
  width: auto;
  max-width: 150px;
  font-size: 0.76rem;
  white-space: nowrap;
  -webkit-line-clamp: 1;
}

.piano-stage.is-fullscreen .status-strip {
  flex: none;
  min-height: 0;
  margin-top: 5px;
  padding: 7px 10px;
  border-radius: 14px;
  gap: 8px;
}

.piano-stage.is-fullscreen .status-icon {
  width: 32px;
  height: 32px;
  border-radius: 10px;
  font-size: 16px;
}

.piano-stage.is-fullscreen .status-title {
  font-size: 0.8rem;
}

.piano-stage.is-fullscreen .status-hint {
  margin-top: 1px;
  font-size: 0.69rem;
}

.piano-stage.is-fullscreen .status-count {
  font-size: 10px;
}

.piano-stage.is-fullscreen .progress-track {
  height: 6px;
  margin-top: 5px;
}

.piano-stage.is-fullscreen .stars {
  margin-top: 2px;
  font-size: 15px;
}

.piano-stage.is-fullscreen .timbre-row {
  flex: none;
  gap: 6px;
  margin-top: 5px;
}

.piano-stage.is-fullscreen .timbre-label {
  font-size: 9px;
}

.piano-stage.is-fullscreen .timbre-options {
  padding-bottom: 2px;
}

.piano-stage.is-fullscreen .timbre-chip {
  min-height: 30px;
  padding: 3px 9px 3px 7px;
  font-size: 0.72rem;
}

.piano-stage.is-fullscreen .key-pc {
  top: 4px;
  left: 4px;
  min-width: 17px;
  height: 17px;
  font-size: 9.5px;
}

.piano-stage.is-fullscreen .keyboard {
  flex: 1 1 auto;
  align-items: stretch;
  min-height: 0;
  margin-top: 7px;
  padding: 4px;
  gap: 3px;
  border-radius: 18px;
}

.piano-stage.is-fullscreen .piano-key {
  height: auto;
  min-height: 0;
  gap: 4px;
  padding: 10px 1px 8px;
  border-radius: 12px;
}

.piano-stage.is-fullscreen .key-number {
  font-size: clamp(1.9rem, 8vmin, 3.6rem);
}

.piano-stage.is-fullscreen .key-solfege {
  font-size: clamp(0.58rem, 2.3vmin, 0.95rem);
}

.piano-stage.is-fullscreen .controls {
  flex: none;
  flex-wrap: nowrap;
  margin-top: 8px;
  gap: 6px;
}

.piano-stage.is-fullscreen .action-btn {
  min-height: 44px;
  padding-inline: 12px;
  font-size: 0.82rem;
}

.piano-stage.is-fullscreen .keyboard-hint,
.piano-stage.is-fullscreen .sheet-card {
  display: none;
}

@media (max-height: 520px) {
  .piano-stage.is-fullscreen {
    padding-top: max(4px, env(safe-area-inset-top));
    padding-bottom: max(6px, env(safe-area-inset-bottom));
  }

  .piano-stage.is-fullscreen .stage-head {
    justify-content: flex-end;
    height: 34px;
  }

  .piano-stage.is-fullscreen .stage-eyebrow {
    display: none;
  }

  .piano-stage.is-fullscreen .sound-toggle {
    width: 34px;
    height: 34px;
  }

  .piano-stage.is-fullscreen .fullscreen-toggle {
    height: 34px;
    padding-inline: 10px;
  }

  .piano-stage.is-fullscreen .song-track {
    margin-top: 0;
    padding-bottom: 3px;
  }

  .piano-stage.is-fullscreen .song-chip {
    min-height: 32px;
    padding-block: 3px;
  }

  .piano-stage.is-fullscreen .song-icon {
    width: 24px;
    height: 24px;
  }

  .piano-stage.is-fullscreen .status-strip {
    margin-top: 4px;
    padding: 5px 9px;
  }

  .piano-stage.is-fullscreen .status-icon {
    width: 28px;
    height: 28px;
    font-size: 14px;
  }

  .piano-stage.is-fullscreen .keyboard {
    margin-top: 5px;
  }

  .piano-stage.is-fullscreen .timbre-row {
    margin-top: 3px;
  }

  .piano-stage.is-fullscreen .timbre-chip {
    min-height: 27px;
    padding-block: 2px;
    font-size: 0.68rem;
  }

  .piano-stage.is-fullscreen .controls {
    margin-top: 6px;
  }

  .piano-stage.is-fullscreen .action-btn {
    min-height: 40px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .confetti-layer {
    display: none;
  }

  .piano-key.is-target,
  .piano-key.is-lit {
    animation: none;
  }

  .piano-key.is-target {
    transform: translateY(-4px);
    box-shadow: 0 0 0 3px #fff, 0 0 0 8px var(--key), 0 0 32px 10px var(--key), 0 12px 0 var(--key-lip), 0 18px 24px -12px rgba(0, 0, 0, 0.5);
  }
}
</style>

<style>
/* Dark theme overrides live in an unscoped block so the `html.dark` ancestor
   selector is kept intact (scoped `:global()` would flatten it away here). */
html.dark .piano-stage {
  --stage-bg-1: #251c40;
  --stage-bg-2: #1c1835;
  --stage-bg-3: #2c1c3f;
  --stage-ink: #f7f1ff;
  --stage-muted: #bcb0d3;
  --surface: rgba(255, 255, 255, 0.07);
  --surface-solid: #241f3d;
  --surface-border: rgba(255, 255, 255, 0.11);
  --line: rgba(255, 255, 255, 0.11);
  --stage-dots: rgba(255, 255, 255, 0.07);
  --stage-glow: rgba(130, 96, 255, 0.22);
  --track: rgba(255, 255, 255, 0.12);
  --focus-ring: #f7f1ff;
  --stage-shadow: 0 34px 70px -36px rgba(0, 0, 0, 0.85), inset 0 1px 0 rgba(255, 255, 255, 0.08);
  border-color: rgba(255, 255, 255, 0.09);
}

html.dark .status-hint.is-nudge {
  color: #ffc27a;
}

html.dark .sheet-paper {
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.045), rgba(255, 255, 255, 0.02));
}
</style>
