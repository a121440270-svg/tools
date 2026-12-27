<template>
  <section class="kids-piano" :class="{ reveal: !isFullscreen }" :aria-label="t('kidsPiano.stageLabel')" style="--rd: 80ms">
    <Teleport to="body" :disabled="!isFullscreen">
    <div
      ref="stageRef"
      class="piano-stage"
      :class="{
        'is-celebrating': celebrating,
        'is-fullscreen': isFullscreen,
        'is-force-landscape': forceLandscape,
        'is-landscape-stage': isLandscapeStage,
        'is-mobile': isMobile
      }"
      :style="{ '--song-color': currentSong.color, '--song-soft': currentSong.soft }"
    >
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
              class="custom-entry-btn"
              :class="{ 'is-active': editorOpen }"
              :aria-label="editorOpen ? t('kidsPiano.editorClose') : t('kidsPiano.customAdd')"
              :title="editorOpen ? t('kidsPiano.editorClose') : t('kidsPiano.customAdd')"
              :aria-expanded="editorOpen"
              aria-controls="kids-piano-score-editor"
              @click="toggleScoreEditor"
            >
              <span class="custom-entry-plus" aria-hidden="true">{{ editorOpen ? '×' : '＋' }}</span>
              <span class="custom-entry-label">{{ t('kidsPiano.customAdd') }}</span>
            </button>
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
            v-for="song in allSongs"
            :key="song.id"
            type="button"
            class="song-chip"
            :class="{ 'is-active': song.id === currentSongId, 'is-custom': song.isCustom, 'is-mastered': isMastered(song.id) }"
            :style="{ '--chip-color': song.color, '--chip-soft': song.soft }"
            :aria-pressed="song.id === currentSongId"
            @click="selectSong(song.id)"
          >
            <span class="song-icon" aria-hidden="true">{{ song.icon }}</span>
            <span class="song-name">{{ songTitle(song) }}</span>
            <span v-if="isMastered(song.id)" class="song-mastered" aria-hidden="true">★</span>
          </button>
        </div>

        <section
          v-if="todayKey"
          class="habit-card"
          :class="{ 'is-daily-done': practicedToday }"
          :aria-label="t('kidsPiano.habitTitle')"
        >
          <div class="habit-daily">
            <span class="habit-daily-icon" aria-hidden="true">{{ practicedToday ? '✅' : '🎯' }}</span>
            <div class="habit-daily-copy">
              <p class="habit-daily-label">{{ practicedToday ? t('kidsPiano.habitDailyDone') : t('kidsPiano.habitDailyLabel') }}</p>
              <p class="habit-daily-goal">{{ dailyGoalText }}</p>
            </div>
            <button
              type="button"
              class="habit-start-btn"
              :class="{ 'is-done': practicedToday }"
              @click="startDailyTask"
            >{{ practicedToday ? t('kidsPiano.playAgain') : t('kidsPiano.habitStart') }}</button>
          </div>

          <div class="habit-summary">
            <div class="habit-stats">
              <span class="habit-stat">
                <span aria-hidden="true">🔥</span>
                <span>{{ streakText }}</span>
              </span>
              <span class="habit-stat">
                <span aria-hidden="true">🏅</span>
                <span>{{ t('kidsPiano.habitMastered', { done: masteredCount, total: allSongs.length }) }}</span>
              </span>
              <span class="habit-stat">
                <span aria-hidden="true">✨</span>
                <span>{{ t('kidsPiano.habitStickers', { done: ownedStickerCount, total: HABIT_STICKERS.length }) }}</span>
              </span>
            </div>
            <button
              type="button"
              class="passport-toggle"
              :aria-expanded="passportOpen"
              aria-controls="kids-piano-passport"
              @click="togglePassport"
            >
              <span>{{ t('kidsPiano.habitPassport') }}</span>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" class="h-3.5 w-3.5" aria-hidden="true">
                <path d="M6 9l6 6 6-6" />
              </svg>
            </button>
          </div>

          <section
            v-if="passportOpen"
            id="kids-piano-passport"
            class="passport-panel"
            :aria-label="t('kidsPiano.habitPassportTitle')"
          >
            <div class="passport-intro">
              <p class="passport-title">{{ t('kidsPiano.habitPassportTitle') }}</p>
              <p class="passport-local">{{ t('kidsPiano.habitPassportLocal') }}</p>
            </div>

            <div class="passport-section">
              <p class="passport-subtitle">{{ t('kidsPiano.habitWeekLabel') }}</p>
              <ol class="week-strip">
                <li
                  v-for="day in weekDays"
                  :key="day.key"
                  class="week-day"
                  :class="{ 'is-practiced': day.practiced, 'is-today': day.isToday }"
                  :title="day.key"
                  :aria-label="day.aria"
                >
                  <span class="week-dot" aria-hidden="true">{{ day.practiced ? '★' : '·' }}</span>
                  <span class="week-name" aria-hidden="true">{{ day.weekday }}</span>
                </li>
              </ol>
            </div>

            <div class="passport-section">
              <p class="passport-subtitle">{{ t('kidsPiano.habitStickerTitle') }} · {{ ownedStickerCount }}/{{ HABIT_STICKERS.length }}</p>
              <div class="sticker-album" role="list" :aria-label="t('kidsPiano.habitStickerTitle')">
                <span
                  v-for="cell in stickerCells"
                  :key="cell.id"
                  class="sticker-cell"
                  :class="{ 'is-owned': cell.owned, 'is-new': lastReward && lastReward.stickerId === cell.id }"
                  role="listitem"
                  :aria-label="cell.aria"
                >
                  <span aria-hidden="true">{{ cell.owned ? cell.emoji : '?' }}</span>
                </span>
              </div>
              <p class="passport-hint">{{ ownedStickerCount >= HABIT_STICKERS.length ? t('kidsPiano.habitStickerAll') : t('kidsPiano.habitStickerHint') }}</p>
            </div>

            <div class="passport-foot">
              <p v-if="resetConfirmOpen" class="passport-reset-confirm" role="status">{{ t('kidsPiano.habitResetConfirm') }}</p>
              <div class="passport-reset-actions">
                <template v-if="resetConfirmOpen">
                  <button type="button" class="passport-btn" @click="resetConfirmOpen = false">{{ t('kidsPiano.editorCancel') }}</button>
                  <button type="button" class="passport-btn is-danger" @click="resetHabitProgress">{{ t('kidsPiano.habitResetConfirmBtn') }}</button>
                </template>
                <button v-else type="button" class="passport-btn is-subtle" @click="resetConfirmOpen = true">{{ t('kidsPiano.habitReset') }}</button>
              </div>
            </div>
          </section>
        </section>

        <p v-if="customNotice" class="custom-notice" :class="`is-${customNotice.tone}`" role="status" aria-live="polite">
          {{ t(customNotice.key, customNotice.params) }}
        </p>

        <!-- Touch-first composer: teleported to <body> so its full-screen
             overlay sits above every page widget, with a note roll + big key
             pad instead of the desktop notation form. Shares editor state. -->
        <Teleport v-if="isMobile" to="body">
          <section
            v-if="editorOpen"
            id="kids-piano-score-editor"
            class="score-editor is-mobile-composer"
            :aria-label="t(editorSongId ? 'kidsPiano.editorEditTitle' : 'kidsPiano.editorNewTitle')"
          >
            <div class="editor-head composer-head">
              <div class="min-w-0">
                <p class="editor-eyebrow">{{ t('kidsPiano.editorEyebrow') }}</p>
                <h3 class="editor-title">{{ t(editorSongId ? 'kidsPiano.editorEditTitle' : 'kidsPiano.editorNewTitle') }}</h3>
              </div>
              <button
                type="button"
                class="editor-close"
                :aria-label="t('kidsPiano.editorClose')"
                :title="t('kidsPiano.editorClose')"
                @click="closeScoreEditor"
              >×</button>
            </div>

            <form class="composer-body" novalidate @submit.prevent="saveCustomSong">
              <div class="composer-settings">
                <label class="editor-field composer-name-field">
                  <span class="editor-label">{{ t('kidsPiano.editorNameLabel') }}</span>
                  <input
                    ref="editorNameRef"
                    v-model="editorName"
                    type="text"
                    class="editor-input"
                    :maxlength="MAX_SCORE_NAME"
                    :placeholder="t('kidsPiano.editorNamePlaceholder')"
                    autocomplete="off"
                    @input="clearEditorSubmitError"
                  >
                </label>
                <div class="composer-tempo">
                  <span class="editor-label">{{ t('kidsPiano.editorTempoLabel') }}</span>
                  <div class="tempo-stepper">
                    <button type="button" class="tempo-step" :aria-label="t('kidsPiano.composerTempoDown')" :disabled="editorTempo <= MIN_TEMPO" @click="stepEditorTempo(-4)">−</button>
                    <span class="tempo-value"><b>{{ editorTempo }}</b> BPM</span>
                    <button type="button" class="tempo-step" :aria-label="t('kidsPiano.composerTempoUp')" :disabled="editorTempo >= MAX_TEMPO" @click="stepEditorTempo(4)">＋</button>
                  </div>
                </div>
              </div>

              <div class="composer-roll-card">
                <div class="composer-roll-head">
                  <span class="editor-label">{{ t('kidsPiano.composerRollLabel') }}</span>
                  <div class="composer-roll-actions">
                    <span v-if="editorParsed.count" class="editor-count">{{ t('kidsPiano.editorNoteCount', { count: editorParsed.count }) }}</span>
                    <button
                      type="button"
                      class="composer-preview-btn"
                      :class="{ 'is-playing': previewPlaying }"
                      :disabled="!editorParsed.count || Boolean(editorParsed.error)"
                      @click="toggleEditorPreview"
                    >
                      <svg v-if="previewPlaying" viewBox="0 0 24 24" fill="currentColor" class="h-3.5 w-3.5" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2.5" /></svg>
                      <svg v-else viewBox="0 0 24 24" fill="currentColor" class="h-3.5 w-3.5" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.52.85l10.2-6.5a1 1 0 0 0 0-1.7L9.52 4.65A1 1 0 0 0 8 5.5z" /></svg>
                      <span>{{ t(previewPlaying ? 'kidsPiano.composerPreviewStop' : 'kidsPiano.composerPreview') }}</span>
                    </button>
                  </div>
                </div>
                <p v-if="editorParsed.error" class="editor-preview-error">{{ t('kidsPiano.editorPreviewBlocked') }}</p>
                <div
                  v-else-if="editorParsed.count"
                  ref="composerRollRef"
                  class="composer-roll"
                  role="group"
                  :aria-label="t('kidsPiano.composerRollLabel')"
                >
                  <template v-for="(line, lineIndex) in editorParsed.lines" :key="lineIndex">
                    <span v-if="lineIndex" class="composer-roll-break" aria-hidden="true">↵</span>
                    <button
                      v-for="note in line"
                      :key="note.flatIndex"
                      type="button"
                      class="composer-note"
                      :class="{ 'is-playing': previewPlaying && editorPreviewIndex === note.flatIndex }"
                      :style="noteStyle(note.index)"
                      :aria-label="t('kidsPiano.composerNoteRemove', { number: DEGREES[note.index] })"
                      @click="removeEditorNote(note.flatIndex)"
                    >
                      <span class="sheet-num" :class="{ 'has-octave': note.index === 7 }">{{ DEGREES[note.index] }}</span>
                      <span class="composer-note-tail" :style="{ width: `${Math.min(4, note.beats) * 8}px` }" aria-hidden="true" />
                    </button>
                  </template>
                </div>
                <div v-else class="composer-roll-empty">
                  <span class="composer-roll-art" aria-hidden="true">🎵</span>
                  <p>{{ t('kidsPiano.composerRollEmpty') }}</p>
                  <p class="composer-roll-sub">{{ t('kidsPiano.composerRollHint') }}</p>
                </div>
              </div>

              <div class="composer-durations">
                <span class="editor-label">{{ t('kidsPiano.editorDurationLabel') }}</span>
                <div class="composer-duration-grid" role="group" :aria-label="t('kidsPiano.editorDurationLabel')">
                  <button
                    v-for="option in BEAT_OPTIONS"
                    :key="option.beats"
                    type="button"
                    class="duration-chip"
                    :class="{ 'is-active': editorBeats === option.beats }"
                    :aria-pressed="editorBeats === option.beats"
                    @click="editorBeats = option.beats"
                  >{{ t(option.key) }}</button>
                </div>
              </div>

              <div class="composer-keys" role="group" :aria-label="t('kidsPiano.editorNotesLabel')">
                <button
                  v-for="key in editorPadKeys"
                  :key="key.index"
                  type="button"
                  class="pad-note composer-key"
                  :style="key.style"
                  :aria-label="key.aria"
                  @click="appendEditorNote(key.index)"
                >
                  <span class="pad-number" :class="{ 'has-octave': key.high }">{{ key.degree }}</span>
                  <span class="pad-label">{{ key.label }}</span>
                </button>
              </div>

              <div class="composer-tools">
                <button type="button" class="editor-mini-btn composer-tool" @click="appendEditorNewLine">{{ t('kidsPiano.editorNewLine') }}</button>
                <button type="button" class="editor-mini-btn composer-tool" @click="deleteLastNotation">{{ t('kidsPiano.editorBackspace') }}</button>
                <button type="button" class="editor-mini-btn composer-tool" :disabled="!editorParsed.count" @click="clearEditorNotes">{{ t('kidsPiano.composerClear') }}</button>
              </div>

              <div class="composer-manual">
                <button
                  type="button"
                  class="composer-manual-toggle"
                  :aria-expanded="composerManualOpen"
                  @click="composerManualOpen = !composerManualOpen"
                >
                  <span>{{ t(composerManualOpen ? 'kidsPiano.composerManualHide' : 'kidsPiano.composerManualShow') }}</span>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" class="h-3.5 w-3.5" :class="{ 'is-open': composerManualOpen }" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
                </button>
                <label v-if="composerManualOpen" class="editor-field">
                  <span class="editor-label">{{ t('kidsPiano.editorNotationLabel') }}</span>
                  <textarea
                    v-model="editorText"
                    class="editor-textarea"
                    rows="3"
                    spellcheck="false"
                    :placeholder="NOTATION_PLACEHOLDER"
                    @input="clearEditorSubmitError"
                  ></textarea>
                  <span class="editor-help">{{ t('kidsPiano.editorHelp') }}</span>
                </label>
              </div>

              <div class="composer-foot">
                <p v-if="editorErrorText" class="editor-error" role="alert">{{ editorErrorText }}</p>
                <p v-else class="editor-local-note">{{ t('kidsPiano.editorLocalOnly') }}</p>
                <div class="composer-actions">
                  <button type="button" class="action-btn action-free editor-cancel" @click="closeScoreEditor">{{ t('kidsPiano.editorCancel') }}</button>
                  <button type="submit" class="action-btn action-save">{{ t(editorSongId ? 'kidsPiano.editorUpdate' : 'kidsPiano.editorSave') }}</button>
                </div>
              </div>
            </form>
          </section>
        </Teleport>

        <section
          v-else-if="editorOpen"
          id="kids-piano-score-editor"
          class="score-editor"
          :aria-label="t(editorSongId ? 'kidsPiano.editorEditTitle' : 'kidsPiano.editorNewTitle')"
        >
          <div class="editor-head">
            <div class="min-w-0">
              <p class="editor-eyebrow">{{ t('kidsPiano.editorEyebrow') }}</p>
              <h3 class="editor-title">{{ t(editorSongId ? 'kidsPiano.editorEditTitle' : 'kidsPiano.editorNewTitle') }}</h3>
            </div>
            <button
              type="button"
              class="editor-close"
              :aria-label="t('kidsPiano.editorClose')"
              :title="t('kidsPiano.editorClose')"
              @click="closeScoreEditor"
            >×</button>
          </div>

          <form class="editor-form" novalidate @submit.prevent="saveCustomSong">
            <div class="editor-meta">
              <label class="editor-field">
                <span class="editor-label">{{ t('kidsPiano.editorNameLabel') }}</span>
                <input
                  ref="editorNameRef"
                  v-model="editorName"
                  type="text"
                  class="editor-input"
                  :maxlength="MAX_SCORE_NAME"
                  :placeholder="t('kidsPiano.editorNamePlaceholder')"
                  autocomplete="off"
                  @input="clearEditorSubmitError"
                >
              </label>
              <label class="editor-field">
                <span class="editor-label editor-tempo-label">
                  <span>{{ t('kidsPiano.editorTempoLabel') }}</span>
                  <b>{{ editorTempo }} BPM</b>
                </span>
                <input
                  v-model.number="editorTempo"
                  type="range"
                  class="editor-range"
                  min="60"
                  max="180"
                  step="2"
                  :aria-label="t('kidsPiano.editorTempoLabel')"
                  @input="clearEditorSubmitError"
                >
              </label>
            </div>

            <div class="editor-block">
              <p class="editor-label">{{ t('kidsPiano.editorNotesLabel') }}</p>
              <div class="editor-pad" role="group" :aria-label="t('kidsPiano.editorNotesLabel')">
                <button
                  v-for="key in editorPadKeys"
                  :key="key.index"
                  type="button"
                  class="pad-note"
                  :style="key.style"
                  :aria-label="key.aria"
                  @click="appendEditorNote(key.index)"
                >
                  <span class="pad-number" :class="{ 'has-octave': key.high }">{{ key.degree }}</span>
                  <span class="pad-label">{{ key.label }}</span>
                </button>
              </div>
            </div>

            <div class="editor-controls">
              <div class="editor-duration-group">
                <span class="editor-label">{{ t('kidsPiano.editorDurationLabel') }}</span>
                <div class="editor-durations" role="group" :aria-label="t('kidsPiano.editorDurationLabel')">
                  <button
                    v-for="option in BEAT_OPTIONS"
                    :key="option.beats"
                    type="button"
                    class="duration-chip"
                    :class="{ 'is-active': editorBeats === option.beats }"
                    :aria-pressed="editorBeats === option.beats"
                    @click="editorBeats = option.beats"
                  >{{ t(option.key) }}</button>
                </div>
              </div>
              <div class="editor-token-actions">
                <button type="button" class="editor-mini-btn" @click="appendEditorNewLine">{{ t('kidsPiano.editorNewLine') }}</button>
                <button type="button" class="editor-mini-btn" @click="deleteLastNotation">{{ t('kidsPiano.editorBackspace') }}</button>
              </div>
            </div>

            <label class="editor-field">
              <span class="editor-label">{{ t('kidsPiano.editorNotationLabel') }}</span>
              <textarea
                v-model="editorText"
                class="editor-textarea"
                rows="4"
                spellcheck="false"
                :placeholder="NOTATION_PLACEHOLDER"
                @input="clearEditorSubmitError"
              ></textarea>
            </label>
            <p class="editor-help">{{ t('kidsPiano.editorHelp') }}</p>

            <div class="editor-preview">
              <div class="editor-preview-head">
                <span class="editor-label">{{ t('kidsPiano.editorPreviewLabel') }}</span>
                <span v-if="editorParsed.count" class="editor-count">{{ t('kidsPiano.editorNoteCount', { count: editorParsed.count }) }}</span>
              </div>
              <div v-if="editorParsed.error" class="editor-preview-error" aria-hidden="true">{{ t('kidsPiano.editorPreviewBlocked') }}</div>
              <div v-else-if="editorParsed.count" class="sheet-paper editor-paper" dir="ltr">
                <div v-for="(line, lineIndex) in editorParsed.lines" :key="lineIndex" class="sheet-line">
                  <span v-for="note in line" :key="note.flatIndex" class="sheet-note" :style="noteStyle(note.index)">
                    <span class="sheet-num" :class="{ 'has-octave': note.index === 7 }">{{ DEGREES[note.index] }}</span>
                    <span v-for="dash in sheetDashes(note.beats)" :key="dash" class="sheet-dash" aria-hidden="true">–</span>
                  </span>
                </div>
              </div>
              <p v-else class="editor-preview-empty">{{ t('kidsPiano.editorEmptyPreview') }}</p>
            </div>

            <div class="editor-foot">
              <p v-if="editorErrorText" class="editor-error" role="alert">{{ editorErrorText }}</p>
              <p v-else class="editor-local-note">{{ t('kidsPiano.editorLocalOnly') }}</p>
              <div class="editor-actions">
                <button type="button" class="action-btn action-free editor-cancel" @click="closeScoreEditor">{{ t('kidsPiano.editorCancel') }}</button>
                <button type="submit" class="action-btn action-save">{{ t(editorSongId ? 'kidsPiano.editorUpdate' : 'kidsPiano.editorSave') }}</button>
              </div>
            </div>
          </form>
        </section>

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

            <div v-if="completed && lastReward" class="reward-line" role="status" aria-live="polite">
              <span class="reward-badge" :class="{ 'is-star': !lastReward.stickerEmoji }" aria-hidden="true">{{ lastReward.stickerEmoji || '⭐' }}</span>
              <span class="reward-copy">
                <b>{{ lastReward.stickerEmoji ? t('kidsPiano.rewardSticker') : t('kidsPiano.rewardStar', { n: lastReward.bonusStars }) }}</b>
                <span>{{ t(lastReward.praiseKey) }}</span>
              </span>
              <span v-if="lastReward.newMastered" class="reward-tag">🏅 {{ t('kidsPiano.rewardMastered') }}</span>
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
            :aria-keyshortcuts="isMobile ? undefined : key.pcKeys"
            :data-note="key.index"
            @pointerdown="onKeyPointerDown(key.index, $event)"
            @click="onKeyClick(key.index, $event)"
          >
            <span class="key-number" :class="{ 'has-octave': key.high }">{{ key.degree }}</span>
            <span class="key-solfege">{{ key.label }}</span>
            <kbd v-if="!isMobile" class="key-mapping" aria-hidden="true">{{ key.mappingLabel }}</kbd>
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
        <div v-if="!isMobile" class="keyboard-mapping-tools">
          <p v-if="isRecordingMapping" class="keyboard-hint" role="status" aria-live="polite">
            {{ mappingFeedback ? t(`kidsPiano.${mappingFeedback}`) : t('kidsPiano.mappingProgress', { count: pendingMapping.length }) }}
          </p>
          <p v-else class="keyboard-hint" :role="mappingFeedback ? 'status' : undefined">
            {{ mappingFeedback ? t(`kidsPiano.${mappingFeedback}`) : t('kidsPiano.keyboardHint') }}
          </p>
          <div class="mapping-actions">
            <button type="button" class="action-btn action-free mapping-action" :disabled="isRecordingMapping" @click="startKeyboardMapping">
              {{ t(hasCustomMapping ? 'kidsPiano.mappingSetAgain' : 'kidsPiano.mappingSet') }}
            </button>
            <button v-if="isRecordingMapping" type="button" class="action-btn action-free mapping-action" @click="cancelKeyboardMapping">
              {{ t('kidsPiano.mappingCancel') }}
            </button>
            <button v-else-if="hasCustomMapping" type="button" class="action-btn action-free mapping-action" @click="resetKeyboardMapping">
              {{ t('kidsPiano.mappingReset') }}
            </button>
          </div>
        </div>

        <div class="sheet-card">
          <div class="sheet-head">
            <div class="flex min-w-0 items-center gap-2.5">
              <span class="sheet-badge" aria-hidden="true">♪</span>
              <div class="min-w-0">
                <p class="sheet-title">{{ t('kidsPiano.sheetTitle') }}</p>
                <p class="sheet-sub">{{ t('kidsPiano.sheetSongLabel', { song: currentSongName }) }}</p>
              </div>
            </div>
            <div class="sheet-head-side">
              <span class="sheet-legend">
                <span class="legend-num" aria-hidden="true">1</span>
                <span aria-hidden="true">=</span>
                <span>{{ t('kidsPiano.highDo') }}</span>
              </span>
              <div v-if="currentSong.isCustom" class="sheet-actions">
                <button type="button" class="sheet-action-btn" @click="openScoreEditor(currentSong)">
                  {{ t('kidsPiano.customEdit') }}
                </button>
                <button
                  type="button"
                  class="sheet-action-btn is-danger"
                  :aria-expanded="deleteTargetId === currentSong.id"
                  @click="askDeleteCurrent"
                >{{ t('kidsPiano.customDelete') }}</button>
              </div>
            </div>
          </div>

          <div v-if="deleteTargetId === currentSong.id" class="delete-confirm" role="group" :aria-label="t('kidsPiano.customDelete')">
            <p>{{ t('kidsPiano.customDeleteConfirm', { name: currentSongName }) }}</p>
            <div class="delete-confirm-actions">
              <button type="button" class="sheet-action-btn" @click="deleteTargetId = ''">{{ t('kidsPiano.editorCancel') }}</button>
              <button type="button" class="sheet-action-btn is-danger-solid" @click="deleteCurrentCustomSong">{{ t('kidsPiano.customDeleteConfirmBtn') }}</button>
            </div>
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
                <span v-for="dash in sheetDashes(note.beats)" :key="dash" class="sheet-dash" aria-hidden="true">–</span>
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
import {
  KIDS_PIANO_CUSTOM_STORAGE_KEY,
  MAX_CUSTOM_SONGS,
  MAX_SCORE_LINES,
  MAX_SCORE_NAME,
  MAX_SCORE_NOTES,
  MAX_BEATS,
  MAX_TEMPO,
  MIN_BEATS,
  MIN_TEMPO,
  buildCustomSong,
  normalizeScoreName,
  parsePianoNotation,
  sanitizeStoredCustomSongs,
  serializeCustomSongs,
  serializePianoLines
} from '~/utils/kidsPianoScore'
import {
  HABIT_STICKERS,
  KIDS_PIANO_HABIT_STORAGE_KEY,
  computeStreak,
  countMastered,
  dateFromDateKey,
  emptyHabitState,
  forgetSong,
  lastSevenDays,
  pickDailySong,
  recordFollowCompletion,
  sanitizeHabitState,
  serializeHabitState,
  toDateKey,
  withLastSong
} from '~/utils/kidsPianoHabit'

const { t, locale } = useI18n()

const HABIT_PRAISE_KEYS = [
  'kidsPiano.praise1',
  'kidsPiano.praise2',
  'kidsPiano.praise3',
  'kidsPiano.praise4'
]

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
const KEYBOARD_MAPPING_STORAGE_KEY = 'onlitools:kids-piano-keyboard-mapping'
const DEFAULT_KEYBOARD_MAPPING = Array.from({ length: 8 }, (_, index) => [
  { code: `Digit${index + 1}`, label: String(index + 1), shortcut: String(index + 1) },
  { code: `Numpad${index + 1}`, label: String(index + 1), shortcut: String(index + 1) },
  { code: `Key${'ASDFGHJK'[index]}`, label: 'ASDFGHJK'[index], shortcut: 'ASDFGHJK'[index] }
])

const NOTATION_PLACEHOLDER = '1 1 5 5 | 6 6 5 - | 4 4 3 3 | 2 2 1 -'
const BEAT_OPTIONS = [
  { beats: 0.5, key: 'kidsPiano.beatHalf', suffix: '_' },
  { beats: 1, key: 'kidsPiano.beatOne', suffix: '' },
  { beats: 2, key: 'kidsPiano.beatTwo', suffix: '-' },
  { beats: 4, key: 'kidsPiano.beatFour', suffix: '---' }
]
const CUSTOM_NOTICE_MS = 4600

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
const customSongs = ref([])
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

// Touch devices are a distinct interaction mode: no physical keyboard mapping,
// a landscape-only fullscreen stage, and a tap-first custom score composer.
const mobileMediaQuery = typeof window !== 'undefined' && typeof window.matchMedia === 'function'
  ? window.matchMedia('(hover: none) and (pointer: coarse)')
  : null
// Initialized to false so SSR and the first client render match; set on mount
// (and kept in sync via the media query change listener).
const isMobile = ref(false)
const isPortrait = ref(false)
const orientationLocked = ref(false)
const forceLandscape = computed(() => isMobile.value && isFullscreen.value && isPortrait.value && !orientationLocked.value)
const isLandscapeStage = computed(() => isMobile.value && isFullscreen.value)

const keyboardMapping = ref(DEFAULT_KEYBOARD_MAPPING.map((keys) => keys.map((key) => ({ ...key }))))
const hasCustomMapping = ref(false)
const isRecordingMapping = ref(false)
const pendingMapping = ref([])
const mappingFeedback = ref('')

// Custom score editor: drafts stay in the page until the user explicitly saves
// them, at which point the whole list is persisted to localStorage.
const editorOpen = ref(false)
const editorSongId = ref('')
const editorName = ref('')
const editorTempo = ref(100)
const editorText = ref('')
const editorBeats = ref(1)
const editorSubmitted = ref(false)
const editorSubmitError = ref('')
const editorNameRef = ref(null)
const deleteTargetId = ref('')
const customNotice = ref(null)
const composerManualOpen = ref(false)
const composerRollRef = ref(null)
const previewPlaying = ref(false)
const editorPreviewIndex = ref(-1)

// Habit loop (Hooked: trigger -> action -> variable reward -> investment).
// Everything stays in this browser; the UI appears after mount so a static
// prerendered page never bakes in a stale "today".
const todayKey = ref('')
const habitState = ref(emptyHabitState())
const passportOpen = ref(false)
const resetConfirmOpen = ref(false)
const lastReward = ref(null)

let runToken = 0
let listenTimer = null
let nudgeTimer = null
let partyTimer = null
let noticeTimer = null
let previewTimer = null
let previewToken = 0
let savedScrollY = 0
let prevBodyOverflow = ''
let composerPrevOverflow = null
let nativeFullscreen = false

const allSongs = computed(() => [...library, ...customSongs.value])
const currentSong = computed(() => allSongs.value.find((song) => song.id === currentSongId.value) || library[0])
const currentSongName = computed(() => songTitle(currentSong.value))
const currentTimbre = computed(() => TIMBRES.find((timbre) => timbre.id === currentTimbreId.value) || TIMBRES[0])
const totalNotes = computed(() => currentSong.value.notes.length)
const codeToNote = computed(() => Object.fromEntries(
  keyboardMapping.value.flatMap((shortcuts, noteIndex) => shortcuts.map(({ code }) => [code, noteIndex]))
))

const masteredIds = computed(() => new Set(Object.keys(habitState.value.mastered)))
const masteredCount = computed(() =>
  countMastered(habitState.value.mastered, allSongs.value.map((song) => song.id))
)
const ownedStickerCount = computed(() => habitState.value.stickers.length)
const practicedToday = computed(() =>
  Boolean(todayKey.value) && habitState.value.days.includes(todayKey.value)
)
const streakCount = computed(() => computeStreak(habitState.value.days, todayKey.value))
const streakText = computed(() => {
  if (!streakCount.value) return t('kidsPiano.habitStreakStart')
  return streakCount.value === 1
    ? t('kidsPiano.habitStreakOne')
    : t('kidsPiano.habitStreak', { n: streakCount.value })
})
const dailySong = computed(() => {
  if (!todayKey.value) return null
  const list = allSongs.value
  const pickedId = pickDailySong(list.map((song) => song.id), todayKey.value)
  return list.find((song) => song.id === pickedId) || library[0]
})
const dailyGoalText = computed(() =>
  t('kidsPiano.habitDailyGoal', { song: dailySong.value ? songTitle(dailySong.value) : '' })
)
const weekDays = computed(() => {
  if (!todayKey.value) return []
  const practiced = new Set(habitState.value.days)
  return lastSevenDays(habitState.value.days, todayKey.value).map((day) => {
    const date = dateFromDateKey(day.key)
    let weekday = ''
    if (date) {
      try {
        weekday = new Intl.DateTimeFormat(locale.value || 'en', { weekday: 'short' }).format(date)
      } catch {
        weekday = ''
      }
    }
    const status = practiced.has(day.key) ? ` ${t('kidsPiano.habitDayPracticed')}` : ''
    return { ...day, weekday, aria: `${day.key}${status}` }
  })
})
const stickerCells = computed(() => {
  const owned = new Set(habitState.value.stickers)
  return HABIT_STICKERS.map((sticker) => ({
    ...sticker,
    owned: owned.has(sticker.id),
    aria: owned.has(sticker.id)
      ? t('kidsPiano.habitStickerOwned', { emoji: sticker.emoji })
      : t('kidsPiano.habitStickerLocked')
  }))
})

function isMastered(songId) {
  return masteredIds.value.has(songId)
}

const keys = computed(() =>
  KEY_PALETTE.map((palette, index) => {
    const label = t(`kidsPiano.${SOLFEGE_KEYS[index]}`)
    const high = index === 7
    const shortcuts = keyboardMapping.value[index]
    const shownKeys = isRecordingMapping.value
      ? [pendingMapping.value[index]?.label || '·']
      : [...new Set(shortcuts.map(({ label: keyLabel }) => keyLabel))]
    return {
      index,
      degree: DEGREES[index],
      pcKeys: [...new Set(shortcuts.map(({ shortcut }) => shortcut))].join(' '),
      mappingLabel: shownKeys.join('/'),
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

const editorParsed = computed(() => parsePianoNotation(editorText.value))

const editorPadKeys = computed(() =>
  KEY_PALETTE.map((palette, index) => {
    const label = t(`kidsPiano.${SOLFEGE_KEYS[index]}`)
    const high = index === 7
    return {
      index,
      degree: DEGREES[index],
      high,
      label,
      aria: high
        ? t('kidsPiano.highKeyAria')
        : t('kidsPiano.keyAria', { number: DEGREES[index], solfege: label }),
      style: {
        '--key-light': palette.light,
        '--key': palette.base,
        '--key-dark': palette.dark,
        '--key-lip': palette.lip,
        '--key-ink': palette.ink
      }
    }
  })
)

// Parse errors use stable codes so the message can follow the active locale.
const editorParseErrorText = computed(() => {
  const error = editorParsed.value.error
  if (!error) return ''
  switch (error.code) {
    case 'rest':
      return t('kidsPiano.editorErrorRest', { line: error.line })
    case 'dashFirst':
      return t('kidsPiano.editorErrorDashFirst', { line: error.line })
    case 'highOnly':
      return t('kidsPiano.editorErrorHighOnly', { line: error.line, token: error.token })
    case 'beatRange':
      return t('kidsPiano.editorErrorBeatRange', {
        line: error.line,
        min: MIN_BEATS,
        max: MAX_BEATS,
        token: error.token
      })
    case 'tooManyNotes':
      return t('kidsPiano.editorErrorTooManyNotes', { max: MAX_SCORE_NOTES })
    case 'tooManyLines':
      return t('kidsPiano.editorErrorTooManyLines', { max: MAX_SCORE_LINES })
    default:
      return t('kidsPiano.editorErrorBadChar', { line: error.line, token: error.token })
  }
})

const editorErrorText = computed(() => {
  if (editorSubmitError.value === 'limit') {
    return t('kidsPiano.editorErrorLimit', { max: MAX_CUSTOM_SONGS })
  }
  if (editorSubmitError.value) return t(editorSubmitError.value)
  if (editorSubmitted.value && !normalizeScoreName(editorName.value)) {
    return t('kidsPiano.editorErrorName', { max: MAX_SCORE_NAME })
  }
  if (editorParsed.value.error) return editorParseErrorText.value
  if (editorSubmitted.value && !editorParsed.value.count) {
    return t('kidsPiano.editorErrorEmpty')
  }
  return ''
})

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

// ---------------------------------------------------------------- custom scores

function songTitle(song) {
  return song.isCustom ? song.name : t(`kidsPiano.songs.${song.id}`)
}

function sheetDashes(beats) {
  return Math.max(0, Math.floor(beats - 1 + 1e-9))
}

function persistCustomSongs(songs) {
  try {
    window.localStorage.setItem(
      KIDS_PIANO_CUSTOM_STORAGE_KEY,
      JSON.stringify(serializeCustomSongs(songs))
    )
    return true
  } catch {
    return false
  }
}

function showCustomNotice(key, tone = 'ok', params = {}) {
  customNotice.value = { key, tone, params }
  if (noticeTimer !== null) clearTimeout(noticeTimer)
  noticeTimer = setTimeout(() => {
    noticeTimer = null
    customNotice.value = null
  }, CUSTOM_NOTICE_MS)
}

// ---------------------------------------------------------------- habit loop

function persistHabitState(state) {
  try {
    window.localStorage.setItem(
      KIDS_PIANO_HABIT_STORAGE_KEY,
      JSON.stringify(serializeHabitState(state))
    )
    return true
  } catch {
    return false
  }
}

function loadHabitState() {
  try {
    const raw = window.localStorage.getItem(KIDS_PIANO_HABIT_STORAGE_KEY)
    if (raw) return sanitizeHabitState(JSON.parse(raw))
  } catch {
    // Ignore blocked or corrupt storage; the habit card still works for
    // this visit and the in-memory state stays usable.
  }
  return emptyHabitState()
}

function rememberLastSong(songId) {
  const next = withLastSong(habitState.value, songId)
  if (next === habitState.value) return
  habitState.value = next
  persistHabitState(next)
}

function startDailyTask() {
  const song = dailySong.value
  if (!song) return
  if (editorOpen.value) closeScoreEditor()
  if (isRecordingMapping.value) cancelKeyboardMapping()
  deleteTargetId.value = ''
  if (currentSongId.value !== song.id) {
    enterFreePlay()
    currentSongId.value = song.id
    rememberLastSong(song.id)
  }
  startFollow()
}

function togglePassport() {
  const next = !passportOpen.value
  if (next && editorOpen.value) closeScoreEditor()
  passportOpen.value = next
  if (!next) resetConfirmOpen.value = false
}

function resetHabitProgress() {
  habitState.value = emptyHabitState()
  lastReward.value = null
  resetConfirmOpen.value = false
  if (persistHabitState(habitState.value)) {
    showCustomNotice('kidsPiano.noticeHabitReset', 'ok')
  } else {
    showCustomNotice('kidsPiano.noticeHabitStorage', 'error')
  }
}

function clearEditorSubmitError() {
  editorSubmitError.value = ''
}

function nextDefaultScoreName() {
  const used = new Set(customSongs.value.map((song) => song.name))
  let number = customSongs.value.length + 1
  let name = t('kidsPiano.customDefaultName', { n: number })
  while (used.has(name) && number < 999) {
    number += 1
    name = t('kidsPiano.customDefaultName', { n: number })
  }
  return name
}

function prepareScoreEditor() {
  if (isFullscreen.value) exitFullscreen()
  if (isRecordingMapping.value) cancelKeyboardMapping()
  stopEditorPreview()
  releaseAllHeld()
  enterFreePlay()
  deleteTargetId.value = ''
  passportOpen.value = false
  resetConfirmOpen.value = false
}

function resetEditorErrors() {
  editorSubmitted.value = false
  editorSubmitError.value = ''
}

function closeScoreEditor() {
  stopEditorPreview()
  editorOpen.value = false
  editorSongId.value = ''
  composerManualOpen.value = false
  resetEditorErrors()
}

function openNewScoreEditor() {
  if (customSongs.value.length >= MAX_CUSTOM_SONGS) {
    showCustomNotice('kidsPiano.noticeLimit', 'error', { max: MAX_CUSTOM_SONGS })
    return
  }
  prepareScoreEditor()
  editorSongId.value = ''
  editorName.value = nextDefaultScoreName()
  editorTempo.value = 100
  editorText.value = ''
  editorBeats.value = 1
  resetEditorErrors()
  editorOpen.value = true
  nextTick(() => {
    editorNameRef.value?.focus()
    editorNameRef.value?.select?.()
  })
}

function openScoreEditor(song) {
  if (!song?.isCustom) return
  prepareScoreEditor()
  editorSongId.value = song.id
  editorName.value = song.name
  editorTempo.value = song.tempo
  editorText.value = serializePianoLines(song.lines)
  editorBeats.value = 1
  resetEditorErrors()
  editorOpen.value = true
  nextTick(() => {
    editorNameRef.value?.focus()
    editorNameRef.value?.select?.()
  })
}

function toggleScoreEditor() {
  if (editorOpen.value) closeScoreEditor()
  else openNewScoreEditor()
}

function appendEditorNote(index) {
  const option = BEAT_OPTIONS.find((item) => item.beats === editorBeats.value) || BEAT_OPTIONS[1]
  const token = `${index === 7 ? "1'" : String(index + 1)}${option.suffix}`
  let next = editorText.value.replace(/[ \t]+$/, '')
  if (next && !next.endsWith('\n') && !next.endsWith('|')) next += ' '
  editorText.value = `${next}${token} `
  clearEditorSubmitError()
  playNote(index, { level: 0.72 })
}

function appendEditorNewLine() {
  const next = editorText.value.replace(/[ \t]+$/, '')
  if (!next || next.endsWith('\n') || next.endsWith('|')) return
  editorText.value = `${next}\n`
  clearEditorSubmitError()
}

function deleteLastNotation() {
  let next = editorText.value.replace(/[ \t]+$/, '')
  if (!next) return
  if (next.endsWith('\n') || next.endsWith('|')) {
    next = next.slice(0, -1).replace(/[ \t]+$/, '')
  } else {
    const match = next.match(/[1-8１-８][\'’′^+]*[-_＿－]*$|-$|[\s\S]$/)
    if (match) next = next.slice(0, -match[0].length).replace(/[ \t]+$/, '')
  }
  editorText.value = next
  clearEditorSubmitError()
}

// Mobile composer helpers: direct manipulation of the note roll and a big
// tempo stepper replace the desktop textarea + slider workflow.
function stepEditorTempo(delta) {
  editorTempo.value = Math.min(MAX_TEMPO, Math.max(MIN_TEMPO, (Number(editorTempo.value) || 100) + delta))
  clearEditorSubmitError()
}

function clearEditorNotes() {
  stopEditorPreview()
  editorText.value = ''
  clearEditorSubmitError()
}

function removeEditorNote(flatIndex) {
  const parsed = editorParsed.value
  if (parsed.error || !parsed.count) return
  const lines = parsed.lines
    .map((line) => line.filter((note) => note.flatIndex !== flatIndex))
    .filter((line) => line.length)
  editorText.value = serializePianoLines(lines)
  clearEditorSubmitError()
}

function stopEditorPreview() {
  previewToken += 1
  if (previewTimer !== null) {
    clearTimeout(previewTimer)
    previewTimer = null
  }
  previewPlaying.value = false
  editorPreviewIndex.value = -1
}

function playEditorStep(index, token) {
  if (token !== previewToken || !editorOpen.value) {
    stopEditorPreview()
    return
  }
  const notes = editorParsed.value.notes
  const note = notes[index]
  if (!note) {
    stopEditorPreview()
    return
  }
  editorPreviewIndex.value = note.flatIndex
  const tempo = Math.min(MAX_TEMPO, Math.max(MIN_TEMPO, Number(editorTempo.value) || 100))
  const noteMs = (60000 / (tempo * LISTEN_SPEED)) * note.beats
  playNote(note.index, {
    ring: Math.min(2.2, Math.max(1.35, (noteMs / 1000) * 2.05)),
    level: 0.8
  })
  const holdMs = Math.max(170, noteMs - 45)
  previewTimer = setTimeout(() => {
    previewTimer = null
    if (token !== previewToken) return
    if (index + 1 >= notes.length) {
      stopEditorPreview()
      return
    }
    playEditorStep(index + 1, token)
  }, holdMs)
}

function toggleEditorPreview() {
  if (previewPlaying.value) {
    stopEditorPreview()
    return
  }
  const parsed = editorParsed.value
  if (parsed.error || !parsed.count) return
  stopEditorPreview()
  const token = previewToken
  previewPlaying.value = true
  playEditorStep(0, token)
}

watch(editorText, () => {
  stopEditorPreview()
  if (editorOpen.value && isMobile.value) {
    nextTick(() => {
      const roll = composerRollRef.value
      if (roll) roll.scrollLeft = roll.scrollWidth
    })
  }
})

watch(editorOpen, (open) => {
  if (typeof document === 'undefined') return
  if (isMobile.value && open) {
    composerPrevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
  } else if (composerPrevOverflow !== null) {
    document.body.style.overflow = composerPrevOverflow
    composerPrevOverflow = null
  }
})

function saveCustomSong() {
  editorSubmitted.value = true
  editorSubmitError.value = ''

  const name = normalizeScoreName(editorName.value)
  if (!name) return

  const parsed = editorParsed.value
  if (parsed.error || !parsed.count) return

  const existingId = editorSongId.value
  if (!existingId && customSongs.value.length >= MAX_CUSTOM_SONGS) {
    editorSubmitError.value = 'limit'
    return
  }

  const id = existingId || `custom-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
  const tempo = Math.min(180, Math.max(60, Math.round(Number(editorTempo.value) || 100)))
  const song = buildCustomSong({ id, name, tempo, lines: parsed.lines })

  let nextSongs
  if (existingId) {
    const index = customSongs.value.findIndex((item) => item.id === existingId)
    if (index === -1) {
      editorSubmitError.value = 'kidsPiano.editorErrorMissing'
      return
    }
    nextSongs = customSongs.value.slice()
    nextSongs[index] = song
  } else {
    nextSongs = [...customSongs.value, song]
  }

  if (!persistCustomSongs(nextSongs)) {
    editorSubmitError.value = 'kidsPiano.editorErrorStorage'
    return
  }

  customSongs.value = nextSongs
  closeScoreEditor()
  deleteTargetId.value = ''
  enterFreePlay()
  currentSongId.value = id
  showCustomNotice(existingId ? 'kidsPiano.noticeUpdated' : 'kidsPiano.noticeSaved', 'ok', { name })
}

function askDeleteCurrent() {
  const song = currentSong.value
  if (!song?.isCustom) return
  deleteTargetId.value = deleteTargetId.value === song.id ? '' : song.id
}

function deleteCurrentCustomSong() {
  const song = currentSong.value
  if (!song?.isCustom) {
    deleteTargetId.value = ''
    return
  }
  const nextSongs = customSongs.value.filter((item) => item.id !== song.id)
  if (!persistCustomSongs(nextSongs)) {
    deleteTargetId.value = ''
    showCustomNotice('kidsPiano.noticeDeleteStorageError', 'error')
    return
  }
  if (editorOpen.value && editorSongId.value === song.id) closeScoreEditor()
  customSongs.value = nextSongs
  deleteTargetId.value = ''
  const cleanedHabit = forgetSong(habitState.value, song.id)
  if (cleanedHabit !== habitState.value) {
    habitState.value = cleanedHabit
    persistHabitState(cleanedHabit)
  }
  enterFreePlay()
  currentSongId.value = library[0].id
  showCustomNotice('kidsPiano.noticeDeleted', 'ok', { name: song.name })
}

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
  lastReward.value = null
}

function selectSong(songId) {
  if (!allSongs.value.some((song) => song.id === songId)) return
  if (editorOpen.value) closeScoreEditor()
  deleteTargetId.value = ''
  if (songId === currentSongId.value) {
    if (mode.value !== 'free' || completed.value) enterFreePlay()
    return
  }
  enterFreePlay()
  currentSongId.value = songId
  rememberLastSong(songId)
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
  lastReward.value = null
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
  lastReward.value = null
}

function completeFollow() {
  completed.value = true
  nudge.value = false
  clearNudgeTimer()
  followIndex.value = totalNotes.value
  celebrating.value = true
  playVictory(0.22)

  const song = currentSong.value
  const result = recordFollowCompletion(habitState.value, song.id, todayKey.value)
  habitState.value = result.state
  lastReward.value = {
    stickerId: result.sticker?.id || '',
    stickerEmoji: result.sticker?.emoji || '',
    bonusStars: result.bonusStars,
    newMastered: result.newMastered,
    praiseKey: HABIT_PRAISE_KEYS[Math.floor(Math.random() * HABIT_PRAISE_KEYS.length)] || HABIT_PRAISE_KEYS[0]
  }
  if (!persistHabitState(result.state)) {
    showCustomNotice('kidsPiano.noticeHabitStorage', 'error')
  }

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

const pointerNotes = new Map()
const heldKeys = new Map()

function isValidSavedMapping(value) {
  if (!Array.isArray(value) || value.length !== 8) return false
  const entries = value.map((entry) => Array.isArray(entry) && entry.length === 1 ? entry[0] : null)
  const codes = entries.map((entry) => entry?.code)
  return entries.every((entry) => entry && typeof entry.label === 'string' && entry.label.length > 0
    && typeof entry.shortcut === 'string' && entry.shortcut.length > 0)
    && codes.every((code) => typeof code === 'string' && code.length > 0 && code !== 'Unidentified')
    && new Set(codes).size === 8
}

function getKeyboardLabel(event) {
  if (event.code.startsWith('Key')) return event.code.slice(3)
  if (event.code.startsWith('Digit')) return event.code.slice(5)
  if (event.code.startsWith('Numpad')) return `Num ${event.code.slice(6)}`
  if (event.key === ' ') return 'Space'
  if (event.key.length === 1) return event.key.toUpperCase()
  return event.key
}

function getAriaKeyboardShortcut(event) {
  if (event.key === ' ') return 'Space'
  return event.key.length === 1 ? event.key.toUpperCase() : event.key
}

function startKeyboardMapping() {
  if (isMobile.value) return
  if (editorOpen.value) closeScoreEditor()
  deleteTargetId.value = ''
  releaseAllHeld()
  if (mode.value !== 'free') enterFreePlay()
  pendingMapping.value = []
  mappingFeedback.value = ''
  isRecordingMapping.value = true
}

function cancelKeyboardMapping() {
  isRecordingMapping.value = false
  pendingMapping.value = []
  mappingFeedback.value = ''
}

function finishKeyboardMapping() {
  const nextMapping = pendingMapping.value.map((key) => [{ ...key }])
  keyboardMapping.value = nextMapping
  hasCustomMapping.value = true
  isRecordingMapping.value = false
  pendingMapping.value = []
  try {
    window.localStorage.setItem(KEYBOARD_MAPPING_STORAGE_KEY, JSON.stringify(nextMapping))
    mappingFeedback.value = 'mappingSaved'
  } catch {
    mappingFeedback.value = 'mappingSavedSessionOnly'
  }
}

function resetKeyboardMapping() {
  keyboardMapping.value = DEFAULT_KEYBOARD_MAPPING.map((shortcuts) => shortcuts.map((key) => ({ ...key })))
  hasCustomMapping.value = false
  mappingFeedback.value = ''
  try {
    window.localStorage.removeItem(KEYBOARD_MAPPING_STORAGE_KEY)
  } catch {
    mappingFeedback.value = 'mappingResetSessionOnly'
  }
}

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
  // Mobile has no physical keyboard mapping; touch is the only input there.
  if (isMobile.value) return
  if (isRecordingMapping.value) {
    if (event.key === 'Escape') {
      event.preventDefault()
      cancelKeyboardMapping()
      return
    }
    if (event.repeat || event.ctrlKey || event.metaKey || event.altKey || event.code === 'Tab') return
    const target = event.target
    if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT' || target.isContentEditable)) return
    if (/^(Shift|Control|Alt|Meta)(Left|Right)$/.test(event.code) || event.code === 'Unidentified') return
    event.preventDefault()
    if (pendingMapping.value.some(({ code }) => code === event.code)) {
      mappingFeedback.value = 'mappingDuplicate'
      return
    }
    pendingMapping.value.push({
      code: event.code,
      label: getKeyboardLabel(event),
      shortcut: getAriaKeyboardShortcut(event)
    })
    mappingFeedback.value = ''
    if (pendingMapping.value.length === 8) finishKeyboardMapping()
    return
  }
  if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return
  const target = event.target
  if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT' || target.isContentEditable)) return
  const noteIndex = codeToNote.value[event.code]
  if (noteIndex === undefined || heldKeys.has(event.code)) return
  event.preventDefault()
  heldKeys.set(event.code, noteIndex)
  pressVisual(noteIndex)
  triggerUserNote(noteIndex)
}

function onWindowKeyUp(event) {
  if (isMobile.value) return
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
  if (!document.hidden) {
    // Crossing midnight while the tab stays open rotates the daily mission
    // and keeps the streak/dot strip truthful.
    todayKey.value = toDateKey()
    return
  }
  releaseAllHeld()
  stopEditorPreview()
  if (mode.value === 'listen') enterFreePlay()
}

// ---------------------------------------------------------------- fullscreen

function syncViewport() {
  if (typeof window === 'undefined') return
  isPortrait.value = window.innerHeight > window.innerWidth
  const orientation = window.screen?.orientation
  if (orientationLocked.value && orientation?.type?.startsWith('portrait')) {
    orientationLocked.value = false
  }
}

function onMobileMediaChange(event) {
  isMobile.value = event.matches
  if (!isMobile.value) {
    orientationLocked.value = false
    if (composerPrevOverflow !== null) {
      document.body.style.overflow = composerPrevOverflow
      composerPrevOverflow = null
    }
    try {
      window.screen?.orientation?.unlock?.()
    } catch {
      // ignore
    }
  }
}

// Mobile "phone becomes a piano" mode: lift the stage into the top layer with
// the Fullscreen API when available, and fall back to a fixed viewport overlay
// (iOS Safari has no element fullscreen) via Teleport to <body>. On touch
// devices the stage is forced into landscape: native Screen Orientation Lock
// when supported, otherwise a 90deg-rotated landscape canvas via CSS.
async function enterFullscreen() {
  if (typeof window === 'undefined' || isFullscreen.value) return
  if (editorOpen.value) closeScoreEditor()
  deleteTargetId.value = ''
  passportOpen.value = false
  resetConfirmOpen.value = false
  syncViewport()
  orientationLocked.value = false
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
  if (isMobile.value && typeof window.screen?.orientation?.lock === 'function') {
    try {
      await window.screen.orientation.lock('landscape')
      orientationLocked.value = true
      syncViewport()
    } catch {
      orientationLocked.value = false
      // UA :fullscreen rules force width/height/transform and block CSS
      // rotation. If the OS refused the orientation lock, drop native
      // fullscreen and keep the fixed overlay so the CSS 90deg fallback can
      // still force a landscape piano canvas.
      if (document.fullscreenElement === stageRef.value) {
        nativeFullscreen = false
        try {
          await document.exitFullscreen()
        } catch {
          // ignore
        }
      }
    }
  }
}

function finishExitFullscreen() {
  if (!isFullscreen.value) return
  isFullscreen.value = false
  nativeFullscreen = false
  orientationLocked.value = false
  document.body.style.overflow = prevBodyOverflow
  try {
    window.screen?.orientation?.unlock?.()
  } catch {
    // ignore
  }
  nextTick(() => {
    syncViewport()
    window.scrollTo(0, savedScrollY)
  })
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
  isMobile.value = Boolean(mobileMediaQuery?.matches)
  syncViewport()
  try {
    const savedTimbre = window.localStorage.getItem(TIMBRE_STORAGE_KEY)
    if (TIMBRES.some((timbre) => timbre.id === savedTimbre)) currentTimbreId.value = savedTimbre
  } catch {
    // Ignore blocked storage; the default piano timbre still works.
  }
  try {
    const savedMapping = window.localStorage.getItem(KEYBOARD_MAPPING_STORAGE_KEY)
    if (savedMapping) {
      const parsedMapping = JSON.parse(savedMapping)
      if (isValidSavedMapping(parsedMapping)) {
        keyboardMapping.value = parsedMapping
        hasCustomMapping.value = true
      }
    }
  } catch {
    // The default mapping remains available when storage is blocked or invalid.
  }
  try {
    const savedScores = window.localStorage.getItem(KIDS_PIANO_CUSTOM_STORAGE_KEY)
    if (savedScores) customSongs.value = sanitizeStoredCustomSongs(JSON.parse(savedScores))
  } catch {
    // Ignore blocked or corrupt storage; the preset songs still work.
  }
  habitState.value = loadHabitState()
  todayKey.value = toDateKey()
  const lastSongId = habitState.value.lastSongId
  if (lastSongId && allSongs.value.some((song) => song.id === lastSongId)) {
    currentSongId.value = lastSongId
  }
  window.addEventListener('pointerup', onPointerRelease)
  window.addEventListener('pointercancel', onPointerRelease)
  window.addEventListener('keydown', onWindowKeyDown)
  window.addEventListener('keyup', onWindowKeyUp)
  window.addEventListener('blur', releaseAllHeld)
  window.addEventListener('resize', syncViewport)
  window.addEventListener('orientationchange', syncViewport)
  document.addEventListener('visibilitychange', onVisibilityChange)
  document.addEventListener('fullscreenchange', onFullscreenChange)
  mobileMediaQuery?.addEventListener?.('change', onMobileMediaChange)
  window.screen?.orientation?.addEventListener?.('change', syncViewport)
})

onBeforeUnmount(() => {
  window.removeEventListener('pointerup', onPointerRelease)
  window.removeEventListener('pointercancel', onPointerRelease)
  window.removeEventListener('keydown', onWindowKeyDown)
  window.removeEventListener('keyup', onWindowKeyUp)
  window.removeEventListener('blur', releaseAllHeld)
  window.removeEventListener('resize', syncViewport)
  window.removeEventListener('orientationchange', syncViewport)
  document.removeEventListener('visibilitychange', onVisibilityChange)
  document.removeEventListener('fullscreenchange', onFullscreenChange)
  mobileMediaQuery?.removeEventListener?.('change', onMobileMediaChange)
  window.screen?.orientation?.removeEventListener?.('change', syncViewport)
  if (isFullscreen.value) {
    if (document.fullscreenElement === stageRef.value) document.exitFullscreen().catch(() => {})
    document.body.style.overflow = prevBodyOverflow
    isFullscreen.value = false
  }
  if (composerPrevOverflow !== null) {
    document.body.style.overflow = composerPrevOverflow
    composerPrevOverflow = null
  }
  runToken += 1
  clearListenTimer()
  clearNudgeTimer()
  clearPartyTimer()
  stopEditorPreview()
  if (noticeTimer !== null) {
    clearTimeout(noticeTimer)
    noticeTimer = null
  }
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

.custom-entry-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  flex: none;
  height: 40px;
  padding: 0 12px 0 9px;
  border: 2px solid rgba(255, 255, 255, 0.38);
  border-radius: 999px;
  background: linear-gradient(180deg, #6a63f7 0%, #4d46d8 100%);
  color: #ffffff;
  font-family: 'Bricolage Grotesque', 'Instrument Sans', ui-sans-serif, sans-serif;
  font-size: 0.77rem;
  font-weight: 700;
  line-height: 1;
  white-space: nowrap;
  box-shadow: 0 4px 0 #3430a5, 0 10px 18px -12px rgba(67, 56, 202, 0.9);
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  transition: transform 0.12s ease, box-shadow 0.12s ease, filter 0.12s ease;
}

.custom-entry-btn:hover {
  filter: brightness(1.06);
  transform: translateY(-1px);
}

.custom-entry-btn:active {
  transform: translateY(3px);
  box-shadow: 0 1px 0 #3430a5;
}

.custom-entry-btn.is-active {
  transform: translateY(3px);
  background: linear-gradient(180deg, #4a43c8 0%, #3c36b0 100%);
  box-shadow: 0 1px 0 #2a2688, inset 0 2px 4px rgba(22, 18, 80, 0.28);
}

.custom-entry-plus {
  display: inline-grid;
  place-items: center;
  width: 17px;
  height: 17px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.2);
  font-size: 0.9rem;
  font-weight: 800;
  line-height: 1;
}

.sound-toggle:focus-visible,
.fullscreen-toggle:focus-visible,
.custom-entry-btn:focus-visible,
.song-chip:focus-visible,
.timbre-chip:focus-visible,
.action-btn:focus-visible,
.sheet-action-btn:focus-visible,
.editor-close:focus-visible,
.duration-chip:focus-visible,
.editor-mini-btn:focus-visible,
.pad-note:focus-visible,
.habit-start-btn:focus-visible,
.passport-toggle:focus-visible,
.passport-btn:focus-visible {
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
  position: relative;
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

.song-chip.is-custom {
  border-style: dashed;
}

.song-chip.is-custom.is-active {
  border-style: solid;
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

.song-chip.is-mastered {
  padding-right: 25px;
}

.song-mastered {
  position: absolute;
  top: 7px;
  right: 8px;
  display: grid;
  place-items: center;
  width: 17px;
  height: 17px;
  border-radius: 999px;
  background: #ffd43b;
  color: #6b3d00;
  font-size: 11px;
  line-height: 1;
  box-shadow: 0 3px 7px -4px rgba(120, 70, 0, 0.7), inset 0 1px 0 rgba(255, 255, 255, 0.7);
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
.pad-number.has-octave::after,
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

.key-mapping {
  position: absolute;
  bottom: 8px;
  left: 50%;
  padding: 3px 4px;
  border-radius: 5px;
  background: rgba(34, 20, 45, 0.72);
  color: #ffffff;
  font-family: 'DM Mono', ui-monospace, monospace;
  font-size: clamp(8px, 2.2vw, 10px);
  font-weight: 600;
  line-height: 1;
  transform: translateX(-50%);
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
  flex: 1 1 280px;
  margin: 0;
  text-align: center;
  font-family: 'DM Mono', ui-monospace, monospace;
  font-size: 10.5px;
  line-height: 1.4;
  letter-spacing: 0.02em;
  color: var(--stage-muted);
}

.keyboard-mapping-tools {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px 12px;
  margin-top: 9px;
}

.mapping-actions {
  display: flex;
  flex: 0 0 auto;
  flex-wrap: wrap;
  justify-content: center;
  gap: 6px;
}

.mapping-action {
  min-height: 36px;
  padding: 0 11px;
  border-radius: 12px;
  font-size: 0.76rem;
}

.mapping-action:disabled {
  cursor: default;
  opacity: 0.62;
}

/* habit loop: daily mission & practice passport ----------------- */

.habit-card {
  margin-top: 10px;
  padding: 10px 11px 9px;
  border: 1.5px solid rgba(244, 176, 60, 0.42);
  border-radius: 20px;
  background: linear-gradient(140deg, rgba(255, 248, 224, 0.9) 0%, rgba(255, 240, 236, 0.88) 100%);
  color: var(--stage-ink);
  box-shadow: 0 12px 26px -24px rgba(120, 72, 12, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.65);
}

.habit-daily {
  display: flex;
  align-items: center;
  gap: 9px;
  min-width: 0;
}

.habit-daily-icon {
  display: grid;
  place-items: center;
  flex: none;
  width: 36px;
  height: 36px;
  border-radius: 12px;
  background: rgba(255, 190, 80, 0.28);
  font-size: 18px;
  line-height: 1;
}

.habit-daily-copy {
  flex: 1 1 auto;
  min-width: 0;
}

.habit-daily-label {
  margin: 0;
  font-family: 'DM Mono', ui-monospace, monospace;
  font-size: 10px;
  font-weight: 600;
  line-height: 1.3;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: #925707;
}

.habit-daily-goal {
  margin: 1px 0 0;
  overflow-wrap: anywhere;
  font-family: 'Bricolage Grotesque', 'Instrument Sans', ui-sans-serif, sans-serif;
  font-size: 0.86rem;
  font-weight: 700;
  line-height: 1.3;
  letter-spacing: -0.01em;
  color: var(--stage-ink);
}

.habit-start-btn {
  flex: none;
  min-height: 36px;
  padding: 0 13px;
  border: 0;
  border-radius: 12px;
  background: linear-gradient(180deg, #ffbd57 0%, #f08c1a 100%);
  color: #3d2100;
  font-family: 'Bricolage Grotesque', 'Instrument Sans', ui-sans-serif, sans-serif;
  font-size: 0.78rem;
  font-weight: 800;
  line-height: 1;
  white-space: nowrap;
  box-shadow: 0 4px 0 #c66e08, 0 9px 16px -12px rgba(180, 100, 0, 0.9);
  cursor: pointer;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
  transition: transform 0.12s ease, box-shadow 0.12s ease, filter 0.12s ease;
}

.habit-start-btn:hover {
  filter: brightness(1.04);
  transform: translateY(-1px);
}

.habit-start-btn:active {
  transform: translateY(3px);
  box-shadow: 0 1px 0 #c66e08;
}

.habit-start-btn.is-done {
  background: linear-gradient(180deg, #2fbf7f 0%, #16915f 100%);
  color: #ffffff;
  box-shadow: 0 4px 0 #0c6b44, 0 9px 16px -12px rgba(10, 110, 68, 0.9);
}

.habit-start-btn.is-done:active {
  box-shadow: 0 1px 0 #0c6b44;
}

.habit-summary {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 6px 8px;
  margin-top: 8px;
  padding-top: 7px;
  border-top: 1px dashed rgba(122, 96, 120, 0.24);
}

.habit-stats {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 5px 6px;
  min-width: 0;
}

.habit-stat {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  min-height: 24px;
  padding: 2px 8px;
  border: 1px solid var(--line);
  border-radius: 999px;
  background: var(--surface);
  color: var(--stage-ink);
  font-size: 0.68rem;
  font-weight: 700;
  line-height: 1.2;
  white-space: nowrap;
}

.passport-toggle {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  flex: none;
  min-height: 32px;
  margin-left: auto;
  padding: 0 10px;
  border: 1.5px solid var(--line);
  border-radius: 999px;
  background: var(--surface);
  color: var(--stage-ink);
  font-family: 'Bricolage Grotesque', 'Instrument Sans', ui-sans-serif, sans-serif;
  font-size: 0.72rem;
  font-weight: 700;
  line-height: 1;
  white-space: nowrap;
  cursor: pointer;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
  transition: transform 0.12s ease, border-color 0.12s ease, background 0.12s ease;
}

.passport-toggle:hover {
  transform: translateY(-1px);
  border-color: rgba(240, 140, 26, 0.55);
}

.passport-toggle svg {
  transition: transform 0.18s ease;
}

.passport-toggle[aria-expanded="true"] svg {
  transform: rotate(180deg);
}

.passport-panel {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 9px;
  padding-top: 9px;
  border-top: 1px dashed rgba(122, 96, 120, 0.24);
}

.passport-title {
  margin: 0;
  font-family: 'Bricolage Grotesque', 'Instrument Sans', ui-sans-serif, sans-serif;
  font-size: 0.9rem;
  font-weight: 700;
  line-height: 1.3;
  letter-spacing: -0.01em;
  color: var(--stage-ink);
}

.passport-local {
  margin: 2px 0 0;
  font-size: 0.68rem;
  line-height: 1.45;
  color: var(--stage-muted);
}

.passport-subtitle {
  margin: 0 0 5px;
  font-family: 'DM Mono', ui-monospace, monospace;
  font-size: 10px;
  font-weight: 600;
  line-height: 1.3;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: var(--stage-muted);
}

.week-strip {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: 5px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.week-day {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  min-width: 0;
  padding: 5px 1px 6px;
  border: 1px solid var(--line);
  border-radius: 11px;
  background: var(--surface);
  color: var(--stage-muted);
}

.week-dot {
  display: grid;
  place-items: center;
  width: 22px;
  height: 22px;
  border-radius: 999px;
  background: rgba(88, 55, 90, 0.08);
  font-size: 11px;
  font-weight: 700;
  line-height: 1;
}

.week-day.is-practiced {
  border-color: rgba(240, 140, 26, 0.45);
  background: rgba(255, 221, 145, 0.46);
  color: #8a4d05;
}

.week-day.is-practiced .week-dot {
  background: #f6a623;
  color: #ffffff;
  box-shadow: 0 3px 7px -4px rgba(160, 100, 10, 0.8), inset 0 1px 0 rgba(255, 255, 255, 0.45);
}

.week-day.is-today {
  outline: 2px solid rgba(240, 140, 26, 0.32);
  outline-offset: 1px;
}

.week-name {
  max-width: 100%;
  overflow: hidden;
  font-family: 'DM Mono', ui-monospace, monospace;
  font-size: 9px;
  font-weight: 600;
  line-height: 1;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.sticker-album {
  display: grid;
  grid-template-columns: repeat(8, minmax(0, 1fr));
  gap: 5px;
}

.sticker-cell {
  display: grid;
  place-items: center;
  aspect-ratio: 1;
  min-height: 30px;
  border: 1px dashed var(--line);
  border-radius: 11px;
  background: rgba(255, 255, 255, 0.34);
  color: var(--stage-muted);
  font-family: 'Bricolage Grotesque', 'Instrument Sans', ui-sans-serif, sans-serif;
  font-size: 0.95rem;
  font-weight: 700;
  line-height: 1;
  user-select: none;
  -webkit-user-select: none;
}

.sticker-cell.is-owned {
  border-style: solid;
  border-color: rgba(240, 140, 26, 0.42);
  background: rgba(255, 255, 255, 0.72);
  color: var(--stage-ink);
  box-shadow: 0 4px 10px -8px rgba(160, 100, 20, 0.55);
  animation: sticker-pop 0.35s cubic-bezier(0.2, 1.5, 0.4, 1) both;
}

.sticker-cell.is-owned.is-new {
  border-color: #f08c1a;
  box-shadow: 0 0 0 2px rgba(240, 140, 26, 0.28);
}

@keyframes sticker-pop {
  from {
    opacity: 0;
    transform: scale(0.6) rotate(-8deg);
  }
  to {
    opacity: 1;
    transform: none;
  }
}

.passport-hint {
  margin: 6px 0 0;
  font-size: 0.68rem;
  line-height: 1.45;
  color: var(--stage-muted);
}

.passport-foot {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 6px 10px;
}

.passport-reset-confirm {
  flex: 1 1 180px;
  margin: 0;
  font-size: 0.72rem;
  font-weight: 600;
  line-height: 1.45;
  color: #8f241a;
}

.passport-reset-actions {
  display: flex;
  gap: 6px;
  margin-left: auto;
}

.passport-btn {
  min-height: 32px;
  padding: 0 10px;
  border: 1.5px solid var(--line);
  border-radius: 10px;
  background: var(--surface);
  color: var(--stage-ink);
  font-family: 'Bricolage Grotesque', 'Instrument Sans', ui-sans-serif, sans-serif;
  font-size: 0.72rem;
  font-weight: 700;
  line-height: 1;
  white-space: nowrap;
  cursor: pointer;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
  transition: transform 0.12s ease, background 0.12s ease, border-color 0.12s ease;
}

.passport-btn:hover {
  transform: translateY(-1px);
  border-color: #6157e8;
}

.passport-btn.is-subtle {
  color: var(--stage-muted);
}

.passport-btn.is-danger {
  border-color: transparent;
  background: #c9372c;
  color: #ffffff;
}

/* finish reward line inside the status strip ----------------- */

.reward-line {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px 8px;
  margin-top: 6px;
  padding-top: 6px;
  border-top: 1px dashed rgba(122, 96, 120, 0.24);
}

.reward-badge {
  display: grid;
  place-items: center;
  flex: none;
  width: 30px;
  height: 30px;
  border-radius: 10px;
  background: #fff3c4;
  font-size: 18px;
  line-height: 1;
  box-shadow: inset 0 0 0 1px rgba(240, 140, 26, 0.3), 0 5px 10px -8px rgba(140, 80, 0, 0.65);
  animation: reward-pop 0.45s cubic-bezier(0.2, 1.6, 0.4, 1) both;
}

.reward-badge.is-star {
  background: #ffe08a;
}

.reward-copy {
  display: flex;
  flex: 1 1 120px;
  flex-direction: column;
  gap: 1px;
  min-width: 0;
  font-size: 0.72rem;
  line-height: 1.35;
  color: var(--stage-muted);
}

.reward-copy b {
  font-family: 'Bricolage Grotesque', 'Instrument Sans', ui-sans-serif, sans-serif;
  font-size: 0.78rem;
  font-weight: 800;
  line-height: 1.25;
  color: var(--stage-ink);
}

.reward-tag {
  flex: none;
  padding: 3px 7px;
  border: 1px solid rgba(240, 140, 26, 0.35);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.58);
  color: #7a4705;
  font-size: 0.66rem;
  font-weight: 700;
  line-height: 1.25;
  white-space: nowrap;
}

@keyframes reward-pop {
  from {
    opacity: 0;
    transform: scale(0.55) rotate(-10deg);
  }
  to {
    opacity: 1;
    transform: none;
  }
}

/* custom notice & score editor --------------------------------- */

.custom-notice {
  margin: 9px 2px 0;
  padding: 8px 11px;
  border: 1.5px solid rgba(13, 138, 85, 0.25);
  border-radius: 13px;
  background: rgba(226, 250, 237, 0.9);
  color: #0b6b46;
  font-size: 0.78rem;
  font-weight: 600;
  line-height: 1.45;
}

.custom-notice.is-error {
  border-color: rgba(201, 55, 44, 0.28);
  background: rgba(255, 236, 232, 0.94);
  color: #8f241a;
}

.score-editor {
  margin-top: 10px;
  padding: 12px 11px 13px;
  border: 1.5px solid rgba(124, 108, 255, 0.42);
  border-radius: 22px;
  background: linear-gradient(160deg, rgba(243, 241, 255, 0.96) 0%, rgba(255, 252, 247, 0.96) 100%);
  color: var(--stage-ink);
  box-shadow: 0 20px 38px -30px rgba(57, 42, 125, 0.65), inset 0 1px 0 rgba(255, 255, 255, 0.8);
}

.editor-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
}

.editor-eyebrow {
  margin: 0;
  font-family: 'DM Mono', ui-monospace, monospace;
  font-size: 10px;
  font-weight: 500;
  line-height: 1.4;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: #6157b8;
}

.editor-title {
  margin: 3px 0 0;
  font-family: 'Bricolage Grotesque', 'Instrument Sans', ui-sans-serif, sans-serif;
  font-size: 1.08rem;
  font-weight: 700;
  line-height: 1.25;
  letter-spacing: -0.015em;
  color: var(--stage-ink);
}

.editor-close {
  display: grid;
  place-items: center;
  flex: none;
  width: 36px;
  height: 36px;
  border: 1.5px solid var(--line);
  border-radius: 999px;
  background: var(--surface);
  color: var(--stage-ink);
  font-size: 1.15rem;
  font-weight: 600;
  line-height: 1;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  transition: transform 0.12s ease, background 0.12s ease;
}

.editor-close:hover {
  background: rgba(124, 108, 255, 0.14);
  transform: translateY(-1px);
}

.editor-close:active {
  transform: scale(0.95);
}

.editor-form {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 10px;
}

.editor-meta {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
  gap: 9px 12px;
  align-items: end;
}

.editor-field {
  display: flex;
  flex-direction: column;
  gap: 5px;
  min-width: 0;
}

.editor-label {
  display: block;
  margin: 0;
  font-family: 'DM Mono', ui-monospace, monospace;
  font-size: 10px;
  font-weight: 600;
  line-height: 1.3;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: var(--stage-muted);
}

.editor-tempo-label {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.editor-tempo-label b {
  color: #4b43c8;
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: 0.02em;
  white-space: nowrap;
}

.editor-input,
.editor-textarea {
  width: 100%;
  border: 1.5px solid var(--line);
  border-radius: 12px;
  background: var(--surface-solid);
  color: var(--stage-ink);
  font-family: 'Bricolage Grotesque', 'Instrument Sans', ui-sans-serif, sans-serif;
  font-size: 16px;
  font-weight: 600;
  line-height: 1.35;
  outline: none;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}

.editor-input {
  height: 42px;
  padding: 0 11px;
}

.editor-textarea {
  min-height: 96px;
  padding: 9px 11px;
  resize: vertical;
  font-family: 'DM Mono', ui-monospace, monospace;
  font-size: 16px;
  font-weight: 500;
  line-height: 1.65;
  letter-spacing: 0.01em;
}

.editor-input::placeholder,
.editor-textarea::placeholder {
  color: var(--stage-muted);
  opacity: 0.62;
}

.editor-input:focus,
.editor-textarea:focus {
  border-color: #6157e8;
  box-shadow: 0 0 0 3px rgba(97, 87, 232, 0.18);
}

.editor-range {
  width: 100%;
  height: 28px;
  margin: 0;
  accent-color: #5b5cf0;
  cursor: pointer;
}

.editor-block {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.editor-pad {
  display: grid;
  grid-template-columns: repeat(8, minmax(0, 1fr));
  gap: 4px;
}

.pad-note {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  min-width: 0;
  height: 48px;
  padding: 4px 0 3px;
  border: 0;
  border-radius: 11px;
  background: linear-gradient(180deg, var(--key-light) 0%, var(--key) 42%, var(--key-dark) 100%);
  color: var(--key-ink);
  box-shadow: 0 4px 0 var(--key-lip), inset 0 1px 0 rgba(255, 255, 255, 0.55);
  cursor: pointer;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
  transition: transform 0.08s ease, box-shadow 0.08s ease, filter 0.08s ease;
}

.pad-note:hover {
  filter: brightness(1.04);
}

.pad-note:active {
  transform: translateY(3px);
  box-shadow: 0 1px 0 var(--key-lip), inset 0 1px 0 rgba(255, 255, 255, 0.4);
}

.pad-number {
  position: relative;
  display: inline-block;
  font-family: 'Bricolage Grotesque', 'Instrument Sans', ui-sans-serif, sans-serif;
  font-size: 1.08rem;
  font-weight: 800;
  line-height: 1;
  letter-spacing: -0.03em;
  pointer-events: none;
}

.pad-label {
  max-width: 100%;
  overflow: hidden;
  font-family: 'Bricolage Grotesque', 'Instrument Sans', ui-sans-serif, sans-serif;
  font-size: 0.55rem;
  font-weight: 700;
  line-height: 1;
  text-align: center;
  text-overflow: ellipsis;
  white-space: nowrap;
  pointer-events: none;
}

.editor-controls {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 8px 10px;
}

.editor-duration-group {
  display: flex;
  flex-direction: column;
  gap: 5px;
  min-width: 0;
}

.editor-durations {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
}

.duration-chip,
.editor-mini-btn {
  min-height: 34px;
  padding: 0 11px;
  border: 1.5px solid var(--line);
  border-radius: 999px;
  background: var(--surface);
  color: var(--stage-ink);
  font-family: 'Bricolage Grotesque', 'Instrument Sans', ui-sans-serif, sans-serif;
  font-size: 0.76rem;
  font-weight: 700;
  line-height: 1;
  white-space: nowrap;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  transition: transform 0.12s ease, background 0.12s ease, border-color 0.12s ease, color 0.12s ease;
}

.duration-chip:hover,
.editor-mini-btn:hover {
  border-color: #6157e8;
  transform: translateY(-1px);
}

.duration-chip:active,
.editor-mini-btn:active {
  transform: translateY(1px) scale(0.98);
}

.duration-chip.is-active {
  border-color: #5b5cf0;
  background: #5b5cf0;
  color: #ffffff;
  box-shadow: 0 4px 10px -7px rgba(67, 56, 202, 0.9);
}

.editor-token-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.editor-mini-btn {
  border-radius: 11px;
  padding: 0 10px;
}

.editor-help {
  margin: 0;
  padding: 8px 10px;
  border-radius: 11px;
  background: rgba(91, 92, 240, 0.06);
  color: var(--stage-muted);
  font-size: 11px;
  line-height: 1.55;
}

.editor-preview {
  padding: 9px 10px 10px;
  border: 1px solid var(--line);
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.48);
}

.editor-preview-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 5px;
}

.editor-count {
  font-family: 'DM Mono', ui-monospace, monospace;
  font-size: 10px;
  color: var(--stage-muted);
  white-space: nowrap;
}

.editor-paper {
  margin-top: 0;
  max-height: 170px;
  overflow-y: auto;
  padding: 4px 7px 5px;
  background: rgba(255, 253, 247, 0.72);
}

.editor-preview-empty,
.editor-preview-error {
  margin: 2px 0 1px;
  font-size: 0.78rem;
  line-height: 1.5;
  color: var(--stage-muted);
}

.editor-preview-error {
  color: #a5341f;
  font-weight: 600;
}

.editor-foot {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px 12px;
}

.editor-local-note,
.editor-error {
  flex: 1 1 210px;
  margin: 0;
  font-size: 0.76rem;
  line-height: 1.45;
}

.editor-local-note {
  color: var(--stage-muted);
}

.editor-error {
  color: #a5341f;
  font-weight: 600;
}

.editor-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
  margin-left: auto;
}

.editor-actions .action-btn {
  min-height: 42px;
  padding-inline: 14px;
  border-radius: 13px;
  font-size: 0.82rem;
}

.action-save {
  background: linear-gradient(180deg, #18a56c 0%, #0d8757 100%);
  color: #ffffff;
  box-shadow: 0 5px 0 #07613e, 0 12px 20px -14px rgba(7, 97, 62, 0.9);
}

.action-save:active {
  box-shadow: 0 2px 0 #07613e;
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

.sheet-head-side {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: 6px;
}

.sheet-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
}

.sheet-action-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 32px;
  padding: 0 10px;
  border: 1.5px solid var(--line);
  border-radius: 999px;
  background: var(--surface);
  color: var(--stage-ink);
  font-family: 'Bricolage Grotesque', 'Instrument Sans', ui-sans-serif, sans-serif;
  font-size: 0.74rem;
  font-weight: 700;
  line-height: 1;
  white-space: nowrap;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  transition: transform 0.12s ease, border-color 0.12s ease, background 0.12s ease, color 0.12s ease;
}

.sheet-action-btn:hover {
  border-color: #6157e8;
  transform: translateY(-1px);
}

.sheet-action-btn:active {
  transform: translateY(1px) scale(0.98);
}

.sheet-action-btn.is-danger {
  border-color: rgba(165, 52, 31, 0.25);
  color: #a5341f;
}

.sheet-action-btn.is-danger:hover {
  border-color: #c9372c;
  background: rgba(255, 236, 232, 0.9);
  color: #8f241a;
}

.sheet-action-btn.is-danger-solid {
  border-color: #c9372c;
  background: #c9372c;
  color: #ffffff;
}

.sheet-action-btn.is-danger-solid:hover {
  border-color: #b02a20;
  background: #b02a20;
  color: #ffffff;
}

.delete-confirm {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px 10px;
  margin-top: 10px;
  padding: 9px 11px;
  border: 1.5px solid rgba(201, 55, 44, 0.28);
  border-radius: 14px;
  background: rgba(255, 236, 232, 0.94);
  color: #7c2118;
}

.delete-confirm p {
  flex: 1 1 200px;
  margin: 0;
  font-size: 0.78rem;
  font-weight: 600;
  line-height: 1.45;
}

.delete-confirm-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-left: auto;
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

/* mobile touch mode: no keyboard mapping -------------------- */

@media (hover: none) and (pointer: coarse) {
  .piano-stage .key-mapping,
  .piano-stage .keyboard-mapping-tools {
    display: none;
  }
}

.piano-stage.is-mobile .key-mapping,
.piano-stage.is-mobile .keyboard-mapping-tools {
  display: none !important;
}

/* mobile touch composer: full-screen, note-roll + big key pad
   (deliberately different from the desktop notation form) ----- */

.score-editor.is-mobile-composer {
  position: fixed;
  inset: 0;
  z-index: 10000;
  display: flex;
  flex-direction: column;
  margin: 0;
  padding: max(10px, env(safe-area-inset-top)) 12px max(10px, env(safe-area-inset-bottom));
  border: 0;
  border-radius: 0;
  background:
    radial-gradient(circle at 100% 0%, rgba(255, 184, 77, 0.28), transparent 42%),
    radial-gradient(circle at 0% 100%, rgba(124, 108, 255, 0.16), transparent 44%),
    linear-gradient(160deg, #fff8e8 0%, #ffe9d5 55%, #ffe4ef 100%);
  overflow: hidden;
  overscroll-behavior: contain;
}

.composer-head {
  flex: none;
  padding: 2px 2px 9px;
  border-bottom: 1.5px solid var(--line);
}

.composer-head .editor-close {
  width: 44px;
  height: 44px;
  font-size: 1.45rem;
}

.composer-body {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  gap: 12px;
  min-height: 0;
  overflow-y: auto;
  padding: 12px 2px 16px;
  overscroll-behavior: contain;
  -webkit-overflow-scrolling: touch;
}

.composer-settings {
  display: grid;
  grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr);
  gap: 10px;
  align-items: end;
}

.composer-name-field .editor-input {
  height: 48px;
  font-size: 17px;
}

.composer-tempo {
  display: flex;
  flex-direction: column;
  gap: 5px;
  min-width: 0;
}

.tempo-stepper {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 48px;
  padding: 4px;
  border: 1.5px solid var(--line);
  border-radius: 14px;
  background: var(--surface-solid);
}

.tempo-step {
  display: grid;
  place-items: center;
  flex: none;
  width: 40px;
  height: 38px;
  border: 0;
  border-radius: 10px;
  background: rgba(91, 92, 240, 0.12);
  color: #4b43c8;
  font-size: 1.25rem;
  font-weight: 800;
  line-height: 1;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}

.tempo-step:disabled {
  opacity: 0.4;
  cursor: default;
}

.tempo-value {
  font-family: 'DM Mono', ui-monospace, monospace;
  font-size: 0.68rem;
  color: var(--stage-muted);
  white-space: nowrap;
}

.tempo-value b {
  color: var(--stage-ink);
  font-size: 1rem;
}

.composer-roll-card {
  padding: 10px 11px 11px;
  border: 1.5px solid rgba(124, 108, 255, 0.28);
  border-radius: 20px;
  background: rgba(255, 255, 255, 0.72);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.85);
}

.composer-roll-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 8px;
}

.composer-roll-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.composer-preview-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  min-height: 34px;
  padding: 0 11px;
  border: 0;
  border-radius: 999px;
  background: linear-gradient(180deg, #5b5cf0 0%, #4338ca 100%);
  color: #ffffff;
  font-family: 'Bricolage Grotesque', 'Instrument Sans', ui-sans-serif, sans-serif;
  font-size: 0.76rem;
  font-weight: 700;
  line-height: 1;
  white-space: nowrap;
  box-shadow: 0 3px 0 #2b2494;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}

.composer-preview-btn.is-playing {
  background: linear-gradient(180deg, #f26a1b 0%, #c2410c 100%);
  box-shadow: 0 3px 0 #8b2c06;
}

.composer-preview-btn:disabled {
  opacity: 0.45;
  cursor: default;
}

.composer-roll {
  display: flex;
  align-items: center;
  gap: 6px;
  min-height: 78px;
  padding: 8px 6px;
  border-radius: 14px;
  background: rgba(255, 253, 247, 0.9);
  overflow-x: auto;
  scrollbar-width: none;
  -webkit-overflow-scrolling: touch;
}

.composer-roll::-webkit-scrollbar {
  display: none;
}

.composer-roll-break {
  padding-inline: 2px;
  font-family: 'DM Mono', ui-monospace, monospace;
  font-size: 0.9rem;
  color: var(--stage-muted);
}

.composer-note {
  position: relative;
  display: flex;
  flex: 0 0 auto;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 46px;
  height: 58px;
  padding: 4px 0 8px;
  border: 0;
  border-radius: 12px;
  background: linear-gradient(180deg, var(--key-light) 0%, var(--key) 45%, var(--key-dark) 100%);
  color: var(--key-ink);
  box-shadow: 0 3px 0 var(--key-lip), inset 0 1px 0 rgba(255, 255, 255, 0.55);
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  transition: transform 0.1s ease, box-shadow 0.1s ease;
}

.composer-note:active {
  transform: translateY(2px);
}

.composer-note.is-playing {
  transform: translateY(-4px) scale(1.06);
  box-shadow: 0 0 0 3px #fff, 0 0 18px 4px var(--key), 0 5px 0 var(--key-lip);
}

.composer-note .sheet-num {
  font-size: 1.35rem;
  font-weight: 800;
}

.composer-note-tail {
  position: absolute;
  bottom: 4px;
  left: 50%;
  height: 4px;
  border-radius: 999px;
  background: currentColor;
  opacity: 0.55;
  transform: translateX(-50%);
}

.composer-roll-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 3px;
  min-height: 78px;
  padding: 10px;
  border-radius: 14px;
  background: rgba(255, 253, 247, 0.9);
  text-align: center;
}

.composer-roll-art {
  font-size: 1.45rem;
}

.composer-roll-empty p {
  margin: 0;
  font-size: 0.79rem;
  font-weight: 600;
  color: var(--stage-ink);
}

.composer-roll-empty .composer-roll-sub {
  font-size: 0.68rem;
  font-weight: 500;
  color: var(--stage-muted);
}

.composer-durations {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.composer-duration-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 6px;
}

.composer-duration-grid .duration-chip {
  min-height: 42px;
  padding: 0 4px;
  border-color: var(--line);
  background: rgba(255, 255, 255, 0.55);
  text-align: center;
}

.composer-keys {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 8px;
}

.composer-key {
  height: 78px;
  gap: 4px;
  border-radius: 16px;
  box-shadow: 0 5px 0 var(--key-lip), 0 10px 14px -8px rgba(0, 0, 0, 0.35), inset 0 2px 0 rgba(255, 255, 255, 0.55);
}

.composer-key .pad-number {
  font-size: 1.5rem;
}

.composer-key .pad-label {
  font-size: 0.62rem;
}

.composer-tools {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
}

.composer-tool {
  min-height: 44px;
  border-radius: 13px;
  text-align: center;
}

.composer-tool:disabled {
  opacity: 0.45;
  cursor: default;
}

.composer-manual {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.composer-manual-toggle {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  align-self: center;
  min-height: 36px;
  padding: 0 14px;
  border: 1px dashed var(--line);
  border-radius: 999px;
  background: transparent;
  color: var(--stage-muted);
  font-family: 'Bricolage Grotesque', 'Instrument Sans', ui-sans-serif, sans-serif;
  font-size: 0.74rem;
  font-weight: 600;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}

.composer-manual-toggle svg {
  transition: transform 0.16s ease;
}

.composer-manual-toggle svg.is-open {
  transform: rotate(180deg);
}

.composer-manual .editor-help {
  font-size: 10px;
}

.composer-foot {
  flex: none;
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 10px 2px 2px;
  border-top: 1.5px solid var(--line);
}

.composer-foot .editor-local-note,
.composer-foot .editor-error {
  flex: none;
  text-align: center;
}

.composer-actions {
  display: grid;
  grid-template-columns: 1fr 1.6fr;
  gap: 10px;
}

.composer-actions .action-btn {
  min-height: 52px;
  border-radius: 16px;
  font-size: 0.95rem;
}

@media (max-height: 480px) {
  .score-editor.is-mobile-composer {
    padding-inline: 16px;
  }

  .composer-body {
    gap: 8px;
    padding-block: 8px 10px;
  }

  .composer-key {
    height: 60px;
  }

  .composer-roll,
  .composer-roll-empty {
    min-height: 62px;
  }

  .composer-note {
    height: 48px;
    width: 40px;
  }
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

  .score-editor {
    padding: 15px 15px 16px;
  }

  .habit-card {
    padding: 11px 13px 10px;
    border-radius: 22px;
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

  .score-editor {
    margin-top: 12px;
    padding: 16px 17px 17px;
    border-radius: 24px;
  }

  .editor-form {
    gap: 11px;
    margin-top: 11px;
  }

  .editor-input {
    font-size: 15px;
  }

  .editor-textarea {
    min-height: 104px;
    font-size: 14px;
  }

  .pad-note {
    height: 54px;
    gap: 3px;
    border-radius: 13px;
  }

  .pad-number {
    font-size: 1.25rem;
  }

  .pad-label {
    font-size: 0.62rem;
  }

  .editor-paper {
    max-height: 210px;
  }

  .editor-actions .action-btn {
    min-height: 44px;
    font-size: 0.84rem;
  }

  .sheet-action-btn {
    min-height: 34px;
  }

  .habit-card {
    margin-top: 12px;
    padding: 12px 15px 11px;
    border-radius: 24px;
  }

  .week-strip {
    gap: 7px;
  }

  .sticker-album {
    grid-template-columns: repeat(16, minmax(0, 1fr));
    gap: 6px;
  }

  .sticker-cell {
    font-size: 1.05rem;
  }

  .habit-start-btn {
    min-height: 38px;
    padding-inline: 15px;
  }
}

@media (min-width: 900px) {
  .song-track {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(122px, 1fr));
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

  .keyboard-mapping-tools .keyboard-hint[role="status"] {
    display: block;
  }
}

@media (max-width: 400px) {
  .action-btn {
    padding-inline: 10px;
    font-size: 0.82rem;
  }

  .stage-head {
    gap: 6px;
  }

  .stage-tools {
    gap: 6px;
  }

  .custom-entry-btn {
    height: 38px;
    padding: 0 9px 0 7px;
    font-size: 0.72rem;
  }

  .stage-eyebrow {
    letter-spacing: 0.1em;
  }

  .editor-actions {
    width: 100%;
  }

  .editor-actions .action-btn {
    flex: 1 1 0;
  }

  .habit-card {
    padding-inline: 9px;
  }

  .habit-daily {
    gap: 7px;
  }

  .habit-daily-icon {
    width: 32px;
    height: 32px;
    font-size: 16px;
  }

  .habit-daily-goal {
    font-size: 0.81rem;
  }

  .habit-start-btn {
    min-height: 34px;
    padding-inline: 10px;
    font-size: 0.74rem;
  }

  .habit-stat {
    padding-inline: 7px;
    font-size: 0.64rem;
  }

  .passport-btn {
    padding-inline: 8px;
    font-size: 0.69rem;
  }
}

/* Narrow phones keep the three header actions on one row by dropping the
   decorative eyebrow above the song picker. */
@media (max-width: 389px) {
  .stage-eyebrow {
    display: none;
  }

  .stage-tools {
    margin-left: auto;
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

/* When the OS refuses an orientation lock (iOS Safari, many Android browsers),
   rotate the whole landscape canvas 90deg so a portrait phone still presents
   a true landscape piano. */
.piano-stage.is-fullscreen.is-force-landscape {
  top: 50%;
  left: 50%;
  right: auto;
  bottom: auto;
  width: 100vh;
  height: 100vw;
  width: 100dvh;
  height: 100dvw;
  transform: translate(-50%, -50%) rotate(90deg);
  transform-origin: center center;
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

.piano-stage.is-fullscreen .custom-entry-btn {
  height: 38px;
  padding-inline: 10px 11px;
  font-size: 0.74rem;
}

.piano-stage.is-fullscreen .score-editor,
.piano-stage.is-fullscreen .custom-notice,
.piano-stage.is-fullscreen .habit-card {
  display: none;
}

.piano-stage.is-fullscreen .song-track {
  display: flex;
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

.piano-stage.is-fullscreen .reward-line {
  gap: 4px 6px;
  margin-top: 3px;
  padding-top: 3px;
}

.piano-stage.is-fullscreen .reward-badge {
  width: 24px;
  height: 24px;
  border-radius: 8px;
  font-size: 15px;
}

.piano-stage.is-fullscreen .reward-copy {
  flex-basis: 90px;
  font-size: 0.62rem;
}

.piano-stage.is-fullscreen .reward-copy b {
  font-size: 0.68rem;
}

.piano-stage.is-fullscreen .reward-tag {
  padding: 2px 6px;
  font-size: 0.58rem;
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

.piano-stage.is-fullscreen .keyboard-mapping-tools {
  flex: none;
  justify-content: center;
  margin-top: 4px;
}

.piano-stage.is-fullscreen .keyboard-mapping-tools .keyboard-hint[role="status"] {
  display: block;
  flex: 1 1 auto;
  font-size: 0.68rem;
}

.piano-stage.is-fullscreen .mapping-action {
  min-height: 32px;
  padding-inline: 9px;
  font-size: 0.7rem;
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

  .piano-stage.is-fullscreen .custom-entry-btn {
    height: 34px;
    padding-inline: 8px 9px;
    font-size: 0.7rem;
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

  .piano-stage.is-fullscreen .reward-copy > span {
    display: none;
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

  .sticker-cell.is-owned,
  .reward-badge {
    animation: none;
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

html.dark .custom-notice {
  border-color: rgba(80, 220, 160, 0.28);
  background: rgba(16, 120, 80, 0.25);
  color: #b8f5d8;
}

html.dark .custom-notice.is-error {
  border-color: rgba(255, 150, 135, 0.3);
  background: rgba(140, 36, 25, 0.32);
  color: #ffd0c8;
}

html.dark .score-editor {
  border-color: rgba(150, 136, 255, 0.4);
  background: linear-gradient(160deg, #2f2758 0%, #231d42 100%);
  box-shadow: 0 24px 44px -30px rgba(0, 0, 0, 0.85), inset 0 1px 0 rgba(255, 255, 255, 0.08);
}

html.dark .score-editor.is-mobile-composer {
  background:
    radial-gradient(circle at 100% 0%, rgba(130, 96, 255, 0.28), transparent 42%),
    radial-gradient(circle at 0% 100%, rgba(255, 184, 77, 0.1), transparent 44%),
    linear-gradient(160deg, #251c40 0%, #1c1835 55%, #2c1c3f 100%);
  box-shadow: none;
}

html.dark .composer-roll-card,
html.dark .composer-roll,
html.dark .composer-roll-empty {
  background: rgba(255, 255, 255, 0.06);
  box-shadow: none;
}

html.dark .tempo-step {
  color: #c4b5fd;
  background: rgba(157, 144, 255, 0.16);
}

html.dark .composer-duration-grid .duration-chip {
  background: rgba(255, 255, 255, 0.08);
}

html.dark .editor-eyebrow {
  color: #b7a8ff;
}

html.dark .editor-close:hover {
  background: rgba(124, 108, 255, 0.22);
}

html.dark .editor-input,
html.dark .editor-textarea {
  background: rgba(13, 10, 28, 0.5);
}

html.dark .editor-input:focus,
html.dark .editor-textarea:focus {
  border-color: #9d90ff;
  box-shadow: 0 0 0 3px rgba(157, 144, 255, 0.24);
}

html.dark .editor-tempo-label b {
  color: #c4b5fd;
}

html.dark .editor-help {
  background: rgba(124, 108, 255, 0.12);
}

html.dark .editor-preview {
  background: rgba(0, 0, 0, 0.18);
}

html.dark .editor-paper {
  background: rgba(255, 255, 255, 0.04);
}

html.dark .editor-preview-error,
html.dark .editor-error {
  color: #ffc27a;
}

html.dark .sheet-action-btn.is-danger {
  border-color: rgba(255, 150, 135, 0.25);
  color: #ffb4a8;
}

html.dark .sheet-action-btn.is-danger:hover {
  border-color: #ff8f80;
  background: rgba(140, 36, 25, 0.35);
  color: #ffd6cf;
}

html.dark .sheet-action-btn.is-danger-solid {
  border-color: #c9372c;
  background: #c9372c;
  color: #ffffff;
}

html.dark .delete-confirm {
  border-color: rgba(255, 150, 135, 0.3);
  background: rgba(120, 34, 25, 0.28);
  color: #ffd6cf;
}

/* dark theme: habit loop */
html.dark .habit-card {
  border-color: rgba(255, 190, 90, 0.26);
  background: linear-gradient(140deg, rgba(92, 62, 22, 0.34) 0%, rgba(66, 32, 72, 0.36) 100%);
  box-shadow: 0 14px 30px -26px rgba(0, 0, 0, 0.8), inset 0 1px 0 rgba(255, 255, 255, 0.06);
}

html.dark .habit-daily-label {
  color: #ffd28a;
}

html.dark .habit-daily-icon {
  background: rgba(255, 190, 80, 0.16);
}

html.dark .week-day.is-practiced {
  border-color: rgba(255, 190, 90, 0.38);
  background: rgba(255, 180, 80, 0.15);
  color: #ffd28a;
}

html.dark .week-day.is-practiced .week-dot {
  background: #ffb347;
  color: #3a2300;
}

html.dark .sticker-cell {
  background: rgba(255, 255, 255, 0.05);
}

html.dark .sticker-cell.is-owned {
  border-color: rgba(255, 190, 90, 0.38);
  background: rgba(255, 255, 255, 0.11);
}

html.dark .passport-reset-confirm {
  color: #ffb4a8;
}

html.dark .passport-btn.is-danger {
  background: #c9372c;
  color: #ffffff;
}
</style>
