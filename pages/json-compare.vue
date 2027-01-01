<template>
  <div class="mx-auto max-w-[1600px]">
    <!-- Header: concise, intent-matched, trust chip next to action -->
    <div class="mb-4 flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
      <div class="min-w-0">
        <div class="flex flex-wrap items-center gap-2.5">
          <p class="text-xs font-semibold uppercase tracking-[0.22em] text-emerald-700 dark:text-emerald-400">
            {{ $t('jsonCompare.category') }}
          </p>
          <span class="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-800 dark:border-emerald-800/70 dark:bg-emerald-950/60 dark:text-emerald-300">
            <svg class="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
            {{ $t('jsonCompare.localBadge') }}
          </span>
        </div>
        <h1 class="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-[28px]">
          {{ $t('jsonCompare.title') }}
        </h1>
        <p class="mt-1 text-sm text-slate-600 dark:text-slate-300">
          {{ $t('jsonCompare.subtitle') }}
        </p>
      </div>
    </div>

    <!-- Workbench frame (fullscreen-capable, like gseen's full-height JSONLint Pro) -->
    <section
      ref="workbenchEl"
      class="workbench-frame flex flex-col overflow-hidden rounded-xl border border-slate-300 bg-white shadow-sm dark:border-slate-700 dark:bg-[#1d2623]"
      :class="isFullscreen ? 'is-fullscreen fixed inset-0 z-50 rounded-none border-0' : ''"
    >
      <!-- Top toolbar inside the frame so fullscreen keeps every control -->
      <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50/90 px-2.5 py-2 dark:border-slate-700 dark:bg-[#18201d] sm:px-3">
        <!-- Mode segmented switcher: Single / Split View / Diff -->
        <div class="inline-flex items-center rounded-lg border border-slate-200 bg-white p-0.5 dark:border-slate-700 dark:bg-[#111715]" role="tablist" :aria-label="$t('jsonCompare.title')">
          <button
            type="button"
            role="tab"
            :aria-selected="mode === 'single'"
            class="mode-tab"
            :class="mode === 'single' ? 'mode-tab-active' : ''"
            @click="setModeSingle"
          >
            <svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <rect x="4" y="3" width="16" height="18" rx="2" /><path d="M8 7h8M8 11h8M8 15h5" />
            </svg>
            <span>{{ $t('jsonCompare.modeSingle') }}</span>
          </button>
          <button
            type="button"
            role="tab"
            :aria-selected="mode === 'split'"
            class="mode-tab"
            :class="mode === 'split' ? 'mode-tab-active' : ''"
            @click="setModeSplit"
          >
            <svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <rect x="3" y="4" width="18" height="16" rx="2" /><path d="M12 4v16" />
            </svg>
            <span>{{ $t('jsonCompare.modeSplit') }}</span>
          </button>
          <button
            type="button"
            role="tab"
            :aria-selected="mode === 'diff'"
            class="mode-tab"
            :class="mode === 'diff' ? 'mode-tab-active' : ''"
            @click="startDiff()"
          >
            <svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M12 3v18M3 7h6M3 12h4M3 17h6M15 7h6M17 12h4M15 17h6" />
            </svg>
            <span>{{ $t('jsonCompare.modeDiff') }}</span>
          </button>
        </div>

        <!-- Formatting & utility controls -->
        <div class="flex flex-wrap items-center gap-1.5 sm:gap-2">
          <label class="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2 text-xs text-slate-600 dark:border-slate-700 dark:bg-[#111715] dark:text-slate-300">
            <span class="hidden sm:inline">{{ $t('jsonCompare.indent') }}</span>
            <select v-model.number="indentSize" class="bg-transparent font-medium text-slate-800 outline-none dark:text-slate-100" :aria-label="$t('jsonCompare.indent')">
              <option :value="2">{{ $t('jsonCompare.spacesUnit', { n: 2 }) }}</option>
              <option :value="4">{{ $t('jsonCompare.spacesUnit', { n: 4 }) }}</option>
            </select>
          </label>

          <button
            type="button"
            class="tool-chip"
            :class="sortKeys ? 'tool-chip-active' : ''"
            :title="$t('jsonCompare.sortKeysHint')"
            :aria-pressed="sortKeys"
            @click="toggleSortKeys"
          >
            <svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M3 6h13M3 12h10M3 18h7M18 9l3-3-3-3M21 6h-7" />
            </svg>
            <span class="hidden sm:inline">{{ $t('jsonCompare.sortKeys') }}</span>
          </button>

          <button
            type="button"
            class="tool-chip"
            :class="wrapLines ? 'tool-chip-active' : ''"
            :aria-pressed="wrapLines"
            @click="wrapLines = !wrapLines"
          >
            <svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M3 6h18M3 12h14a4 4 0 0 1 0 8h-3M12 17l-3 3 3 3" />
            </svg>
            <span class="hidden sm:inline">{{ $t('jsonCompare.wrap') }}</span>
          </button>

          <button
            type="button"
            class="tool-chip"
            @click="loadSample()"
          >
            <svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6M8 13h8M8 17h5" />
            </svg>
            <span>{{ $t('jsonCompare.sample') }}</span>
          </button>

          <button
            type="button"
            class="tool-chip"
            @click="openUrlModal(mode === 'single' ? 'left' : 'right')"
          >
            <svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" /><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
            </svg>
            <span class="hidden sm:inline">{{ $t('jsonCompare.fromUrl') }}</span>
          </button>

          <button
            type="button"
            class="tool-chip"
            :title="$t('jsonCompare.help')"
            :aria-label="$t('jsonCompare.help')"
            @click="showHelp = true"
          >
            <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="9" /><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01" />
            </svg>
          </button>

          <button
            type="button"
            class="tool-chip"
            :title="isFullscreen ? $t('jsonCompare.exitFullscreen') : $t('jsonCompare.fullscreen')"
            :aria-label="isFullscreen ? $t('jsonCompare.exitFullscreen') : $t('jsonCompare.fullscreen')"
            @click="toggleFullscreen"
          >
            <svg v-if="!isFullscreen" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M8 3H5a2 2 0 0 0-2 2v3M16 3h3a2 2 0 0 1 2 2v3M8 21H5a2 2 0 0 1-2-2v-3M16 21h3a2 2 0 0 0 2-2v-3" />
            </svg>
            <svg v-else class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M8 3v3a2 2 0 0 1-2 2H3M21 8h-3a2 2 0 0 1-2-2V3M3 16h3a2 2 0 0 1 2 2v3M16 21v-3a2 2 0 0 1 2-2h3" />
            </svg>
          </button>
        </div>
      </div>

      <!-- Slim status summary bar -->
      <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-white px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-[#1d2623]">
        <div class="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
          <span v-if="mode === 'diff' && diffResult" class="flex flex-wrap items-center gap-2.5 font-mono">
            <span class="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-400" :title="$t('jsonCompare.added')">
              <span class="h-2 w-2 rounded-sm bg-emerald-500" />+{{ diffResult.stats.addedLines }}
            </span>
            <span class="inline-flex items-center gap-1 font-semibold text-red-700 dark:text-red-400" :title="$t('jsonCompare.removed')">
              <span class="h-2 w-2 rounded-sm bg-red-500" />-{{ diffResult.stats.removedLines }}
            </span>
            <span class="inline-flex items-center gap-1 font-semibold text-amber-700 dark:text-amber-400">
              <span class="h-2 w-2 rounded-sm bg-amber-400" />~{{ diffResult.stats.modifiedLines }}
            </span>
            <span class="hidden text-slate-500 dark:text-slate-400 sm:inline">
              {{ $t('jsonCompare.statsLineChanges', { added: diffResult.stats.addedLines, removed: diffResult.stats.removedLines, modified: diffResult.stats.modifiedLines }) }}
            </span>
          </span>
          <span class="flex min-w-0 items-center gap-1.5 text-slate-600 dark:text-slate-300">
            <span
              class="h-2 w-2 shrink-0 rounded-full"
              :class="summaryPillClass"
            />
            <span class="truncate" :title="summaryText">{{ summaryText }}</span>
          </span>
          <span v-if="mode === 'diff' && diffStale" class="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-medium text-amber-800 dark:bg-amber-950/70 dark:text-amber-300">
            {{ $t('jsonCompare.diffOutdated') }}
          </span>
        </div>

        <div class="flex flex-wrap items-center gap-1.5">
          <button
            v-if="mode !== 'single'"
            type="button"
            class="inline-flex h-7 items-center gap-1 rounded-md px-2 text-[11px] font-medium text-slate-600 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
            :class="showFieldPanel ? 'bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-white' : ''"
            @click="showFieldPanel = !showFieldPanel"
          >
            {{ $t('jsonCompare.fieldChanges') }}
            <span class="rounded bg-slate-200 px-1.5 py-px font-mono text-[10px] dark:bg-slate-700">{{ fieldSummary.total }}</span>
            <svg class="h-3 w-3 transition-transform" :class="showFieldPanel ? 'rotate-180' : ''" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
          </button>
          <button
            v-if="mode === 'diff'"
            type="button"
            class="inline-flex h-7 items-center gap-1 rounded-md px-2 text-[11px] font-medium text-slate-600 transition hover:bg-slate-100 disabled:opacity-40 dark:text-slate-300 dark:hover:bg-slate-800"
            :disabled="diffResult?.identical"
            @click="copyPatch"
          >
            {{ $t('jsonCompare.copyPatch') }}
          </button>
          <button
            v-if="mode === 'diff'"
            type="button"
            class="inline-flex h-7 items-center gap-1 rounded-md px-2 text-[11px] font-medium text-slate-600 transition hover:bg-slate-100 disabled:opacity-40 dark:text-slate-300 dark:hover:bg-slate-800"
            :disabled="diffResult?.identical"
            @click="downloadPatch"
          >
            {{ $t('jsonCompare.downloadPatch') }}
          </button>
        </div>
      </div>

      <!-- Panes -->
      <div class="relative flex min-h-0 flex-1 flex-col" dir="ltr">
        <!-- SINGLE MODE -->
        <div v-if="mode === 'single'" class="flex min-h-0 flex-1 flex-col">
          <div class="pane-bar">
            <div class="flex min-w-0 items-center gap-2">
              <span class="pane-title">{{ $t('jsonCompare.originalLabel') }}</span>
              <span class="status-pill" :class="lintStatusClass('left')">{{ lintStatusText('left') }}</span>
            </div>
            <div class="flex items-center gap-1">
              <button type="button" class="pane-link-btn" @click="pasteInto('left')">{{ $t('jsonCompare.paste') }}</button>
              <button type="button" class="pane-link-btn hidden sm:inline-flex" @click="openUrlModal('left')">{{ $t('jsonCompare.fromUrl') }}</button>
              <button type="button" class="pane-link-btn hidden sm:inline-flex" @click="triggerUpload('left')">{{ $t('jsonCompare.uploadFile') }}</button>
              <button type="button" class="pane-link-btn hidden sm:inline-flex" @click="minifySide('left')" :title="$t('jsonCompare.minifyTooltip')">{{ $t('jsonCompare.minify') }}</button>
              <button type="button" class="pane-link-btn" @click="copySide('left')">{{ copiedSide === 'left' ? $t('jsonCompare.copied') : $t('jsonCompare.copy') }}</button>
              <button type="button" class="pane-link-btn hidden sm:inline-flex" @click="downloadSide('left')">{{ $t('jsonCompare.download') }}</button>
            </div>
          </div>
          <div class="relative min-h-0 flex-1 bg-[#202a27]" dir="ltr">
            <CodeMirrorEditor
              ref="leftEditorRef"
              v-model="leftJson"
              language="json"
              :theme="editorTheme"
              :line-wrapping="wrapLines"
              :error-line="errorLine.left"
              :placeholder="$t('jsonCompare.placeholderSingle')"
            />

            <!-- Floating icon action rail (gseen signature) -->
            <div class="action-rail">
              <button
                type="button"
                class="rail-btn rail-btn-main"
                :class="railStateClass('left')"
                :title="$t('jsonCompare.lintTooltip')"
                :aria-label="$t('jsonCompare.lint')"
                @click="lintSide('left')"
              >
                <svg v-if="fetching.left" class="h-5 w-5 animate-spin" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><circle cx="12" cy="12" r="9" stroke-opacity="0.25" /><path d="M21 12a9 9 0 0 0-9-9" /></svg>
                <svg v-else-if="lintStates.left === 'error'" class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
                <svg v-else class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 4.5 4.5L19 7" /><path d="M3 5h4M17 19h4" opacity="0.6" /></svg>
              </button>
              <button type="button" class="rail-btn" :title="$t('jsonCompare.resetTooltip')" :aria-label="$t('jsonCompare.reset')" @click="resetSide('left')">
                <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14M10 11v5M14 11v5" /></svg>
              </button>
              <button type="button" class="rail-btn" :title="$t('jsonCompare.splitViewTooltip')" :aria-label="$t('jsonCompare.splitView')" @click="enterSplitFromSingle('left')">
                <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M12 4v16" /></svg>
              </button>
              <button type="button" class="rail-btn" :title="$t('jsonCompare.copy')" :aria-label="$t('jsonCompare.copy')" @click="copySide('left')">
                <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="12" height="12" rx="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" /></svg>
              </button>
            </div>

            <!-- Error bubble (gseen ErrorView: black popover + arrow + red circle X) -->
            <Transition name="bubble">
              <div v-if="lintErrors.left && showError.left" class="error-bubble" role="alert">
                <button type="button" class="error-close" :title="$t('jsonCompare.closeError')" :aria-label="$t('jsonCompare.closeError')" @click="showError.left = false">
                  <svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
                </button>
                <div class="error-badge">{{ lintErrors.left.line > 0 ? $t('jsonCompare.lineColShort', { line: lintErrors.left.line, column: lintErrors.left.column }) : $t('jsonCompare.lint') }}</div>
                <pre class="error-message">{{ lintErrors.left.message }}</pre>
                <pre v-if="lintErrors.left.snippet" class="error-snippet">{{ lintErrors.left.snippet }}</pre>
                <div class="mt-3 flex flex-wrap items-center gap-2">
                  <button v-if="lintErrors.left.line > 0" type="button" class="error-action-btn" @click="jumpToError('left')">
                    {{ $t('jsonCompare.goToError') }}
                  </button>
                </div>
              </div>
            </Transition>
          </div>
        </div>

        <!-- SPLIT MODE (50/50 by default, draggable divider on desktop) -->
        <div v-else-if="mode === 'split'" class="flex min-h-0 flex-1 flex-col md:flex-row">
          <!-- Left pane -->
          <div class="relative flex h-[380px] min-h-0 flex-col md:h-auto md:min-w-0" :style="isDesktop ? { width: `${splitPercent}%` } : {}" :class="isDesktop ? 'shrink-0' : ''">
            <div class="pane-bar">
              <div class="flex min-w-0 items-center gap-2">
                <span class="pane-title">{{ $t('jsonCompare.originalLabel') }}</span>
                <span class="status-pill" :class="lintStatusClass('left')">{{ lintStatusText('left') }}</span>
              </div>
              <div class="flex items-center gap-1">
                <button type="button" class="pane-link-btn" @click="copySideToSide('left')">{{ $t('jsonCompare.copyToRight') }}</button>
                <button type="button" class="pane-link-btn" @click="swapSides" :title="$t('jsonCompare.swap')">
                  <span class="hidden lg:inline">{{ $t('jsonCompare.swap') }}</span><span class="lg:hidden">⇄</span>
                </button>
                <button type="button" class="pane-link-btn" @click="pasteInto('left')">{{ $t('jsonCompare.paste') }}</button>
                <button type="button" class="pane-link-btn hidden sm:inline-flex" @click="openUrlModal('left')">{{ $t('jsonCompare.fromUrl') }}</button>
                <button type="button" class="pane-link-btn" @click="copySide('left')">{{ copiedSide === 'left' ? $t('jsonCompare.copied') : $t('jsonCompare.copy') }}</button>
              </div>
            </div>
            <div class="relative min-h-0 flex-1 bg-[#202a27]" dir="ltr">
              <CodeMirrorEditor
                ref="leftEditorRef"
                v-model="leftJson"
                language="json"
                :theme="editorTheme"
                :line-wrapping="wrapLines"
                :error-line="errorLine.left"
                :placeholder="$t('jsonCompare.placeholderLeft')"
              />
              <div class="action-rail">
                <button type="button" class="rail-btn rail-btn-main" :class="railStateClass('left')" :title="$t('jsonCompare.lintTooltip')" :aria-label="$t('jsonCompare.lint')" @click="lintSide('left')">
                  <svg v-if="fetching.left" class="h-5 w-5 animate-spin" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><circle cx="12" cy="12" r="9" stroke-opacity="0.25" /><path d="M21 12a9 9 0 0 0-9-9" /></svg>
                  <svg v-else-if="lintStates.left === 'error'" class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
                  <svg v-else class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 4.5 4.5L19 7" /><path d="M3 5h4M17 19h4" opacity="0.6" /></svg>
                </button>
                <button type="button" class="rail-btn" :title="$t('jsonCompare.resetTooltip')" :aria-label="$t('jsonCompare.reset')" @click="resetSide('left')">
                  <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14M10 11v5M14 11v5" /></svg>
                </button>
                <button type="button" class="rail-btn" :title="$t('jsonCompare.copy')" :aria-label="$t('jsonCompare.copy')" @click="copySide('left')">
                  <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="12" height="12" rx="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" /></svg>
                </button>
              </div>

              <Transition name="bubble">
                <div v-if="lintErrors.left && showError.left" class="error-bubble" role="alert">
                  <button type="button" class="error-close" :title="$t('jsonCompare.closeError')" :aria-label="$t('jsonCompare.closeError')" @click="showError.left = false">
                    <svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
                  </button>
                  <div class="error-badge">{{ lintErrors.left.line > 0 ? $t('jsonCompare.lineColShort', { line: lintErrors.left.line, column: lintErrors.left.column }) : $t('jsonCompare.leftSideName') }}</div>
                  <pre class="error-message">{{ lintErrors.left.message }}</pre>
                  <pre v-if="lintErrors.left.snippet" class="error-snippet">{{ lintErrors.left.snippet }}</pre>
                  <div class="mt-3 flex flex-wrap items-center gap-2">
                    <button v-if="lintErrors.left.line > 0" type="button" class="error-action-btn" @click="jumpToError('left')">
                      {{ $t('jsonCompare.goToError') }}
                    </button>
                    <button type="button" class="error-secondary-btn" @click="startDiff({ raw: true })">
                      {{ $t('jsonCompare.compareAnyway') }}
                    </button>
                  </div>
                </div>
              </Transition>
            </div>
          </div>

          <!-- Draggable divider -->
          <div
            class="hidden w-1.5 shrink-0 cursor-col-resize bg-slate-200 transition hover:bg-emerald-500 dark:bg-slate-700 dark:hover:bg-emerald-500 md:block"
            role="separator"
            aria-orientation="vertical"
            @pointerdown="startResizeSplit"
          />

          <!-- Right pane -->
          <div class="relative flex h-[380px] min-h-0 flex-1 flex-col md:h-auto md:min-w-0">
            <div class="pane-bar">
              <div class="flex min-w-0 items-center gap-2">
                <span class="pane-title">{{ $t('jsonCompare.modifiedLabel') }}</span>
                <span class="status-pill" :class="lintStatusClass('right')">{{ lintStatusText('right') }}</span>
              </div>
              <div class="flex items-center gap-1">
                <button type="button" class="pane-link-btn" @click="copySideToSide('right')">{{ $t('jsonCompare.copyToLeft') }}</button>
                <button type="button" class="pane-link-btn" @click="pasteInto('right')">{{ $t('jsonCompare.paste') }}</button>
                <button type="button" class="pane-link-btn hidden sm:inline-flex" @click="triggerUpload('right')">{{ $t('jsonCompare.uploadFile') }}</button>
                <button type="button" class="pane-link-btn hidden sm:inline-flex" @click="openUrlModal('right')">{{ $t('jsonCompare.fromUrl') }}</button>
                <button type="button" class="pane-link-btn hidden sm:inline-flex" @click="minifySide('right')" :title="$t('jsonCompare.minifyTooltip')">{{ $t('jsonCompare.minify') }}</button>
                <button type="button" class="pane-link-btn" @click="copySide('right')">{{ copiedSide === 'right' ? $t('jsonCompare.copied') : $t('jsonCompare.copy') }}</button>
              </div>
            </div>
            <div class="relative min-h-0 flex-1 bg-[#202a27]" dir="ltr">
              <CodeMirrorEditor
                ref="rightEditorRef"
                v-model="rightJson"
                language="json"
                :theme="editorTheme"
                :line-wrapping="wrapLines"
                :error-line="errorLine.right"
                :placeholder="$t('jsonCompare.placeholderRight')"
              />
              <div class="action-rail">
                <!-- Diff button: highlighted like gseen's Diff action -->
                <button
                  type="button"
                  class="rail-btn rail-btn-diff"
                  :title="$t('jsonCompare.diffTooltip')"
                  :aria-label="$t('jsonCompare.diffAction')"
                  @click="startDiff()"
                >
                  <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M12 3v18M3 8h6M3 16h6M15 8h6M15 16h6" /><circle cx="12" cy="12" r="1.6" fill="currentColor" />
                  </svg>
                </button>
                <!-- Cancel split-view (gseen .split-view.cancel) -->
                <button type="button" class="rail-btn" :title="$t('jsonCompare.cancelSplitTooltip')" :aria-label="$t('jsonCompare.cancelSplit')" @click="setModeSingle">
                  <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                    <rect x="3" y="4" width="18" height="16" rx="2" /><path d="M12 4v16M15 10l3 2-3 2M9 10l-3 2 3 2" />
                  </svg>
                </button>
                <button type="button" class="rail-btn rail-btn-main" :class="railStateClass('right')" :title="$t('jsonCompare.lintTooltip')" :aria-label="$t('jsonCompare.lint')" @click="lintSide('right')">
                  <svg v-if="fetching.right" class="h-5 w-5 animate-spin" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><circle cx="12" cy="12" r="9" stroke-opacity="0.25" /><path d="M21 12a9 9 0 0 0-9-9" /></svg>
                  <svg v-else-if="lintStates.right === 'error'" class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
                  <svg v-else class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 4.5 4.5L19 7" /><path d="M3 5h4M17 19h4" opacity="0.6" /></svg>
                </button>
                <button type="button" class="rail-btn" :title="$t('jsonCompare.resetTooltip')" :aria-label="$t('jsonCompare.reset')" @click="resetSide('right')">
                  <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14M10 11v5M14 11v5" /></svg>
                </button>
              </div>

              <Transition name="bubble">
                <div v-if="lintErrors.right && showError.right" class="error-bubble" role="alert">
                  <button type="button" class="error-close" :title="$t('jsonCompare.closeError')" :aria-label="$t('jsonCompare.closeError')" @click="showError.right = false">
                    <svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
                  </button>
                  <div class="error-badge">{{ lintErrors.right.line > 0 ? $t('jsonCompare.lineColShort', { line: lintErrors.right.line, column: lintErrors.right.column }) : $t('jsonCompare.rightSideName') }}</div>
                  <pre class="error-message">{{ lintErrors.right.message }}</pre>
                  <pre v-if="lintErrors.right.snippet" class="error-snippet">{{ lintErrors.right.snippet }}</pre>
                  <div class="mt-3 flex flex-wrap items-center gap-2">
                    <button v-if="lintErrors.right.line > 0" type="button" class="error-action-btn" @click="jumpToError('right')">
                      {{ $t('jsonCompare.goToError') }}
                    </button>
                    <button type="button" class="error-secondary-btn" @click="startDiff({ raw: true })">
                      {{ $t('jsonCompare.compareAnyway') }}
                    </button>
                  </div>
                </div>
              </Transition>
            </div>
          </div>
        </div>

        <!-- DIFF MODE: Original (33%) | Merged inline diff (34%) | Modified (33%) -->
        <div v-else class="flex min-h-0 flex-1 flex-col lg:flex-row">
          <!-- Left editor A -->
          <div class="flex h-[240px] min-h-0 flex-col lg:h-auto lg:w-[33%] lg:shrink-0">
            <div class="pane-bar">
              <div class="flex min-w-0 items-center gap-2">
                <span class="pane-title">{{ $t('jsonCompare.originalLabel') }}</span>
                <span class="status-pill" :class="lintStatusClass('left')">{{ lintStatusText('left') }}</span>
              </div>
              <div class="flex items-center gap-1">
                <button type="button" class="pane-link-btn" @click="copySide('left')">{{ copiedSide === 'left' ? $t('jsonCompare.copied') : $t('jsonCompare.copy') }}</button>
                <button type="button" class="pane-link-btn" @click="downloadSide('left')">{{ $t('jsonCompare.download') }}</button>
              </div>
            </div>
            <div class="relative min-h-0 flex-1 bg-[#202a27]" dir="ltr">
              <CodeMirrorEditor
                ref="leftEditorRef"
                v-model="leftJson"
                language="json"
                :theme="editorTheme"
                :line-wrapping="wrapLines"
                :diff-ranges="diffResult?.leftRanges || []"
                :error-line="errorLine.left"
                :placeholder="$t('jsonCompare.placeholderLeft')"
              />
              <div class="action-rail">
                <button type="button" class="rail-btn rail-btn-main" :class="railStateClass('left')" :title="$t('jsonCompare.lintTooltip')" :aria-label="$t('jsonCompare.lint')" @click="lintSide('left')">
                  <svg v-if="lintStates.left === 'error'" class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
                  <svg v-else class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 4.5 4.5L19 7" /></svg>
                </button>
                <button type="button" class="rail-btn" :title="$t('jsonCompare.copy')" :aria-label="$t('jsonCompare.copy')" @click="copySide('left')">
                  <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="12" height="12" rx="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" /></svg>
                </button>
              </div>

              <Transition name="bubble">
                <div v-if="lintErrors.left && showError.left" class="error-bubble" role="alert">
                  <button type="button" class="error-close" :title="$t('jsonCompare.closeError')" :aria-label="$t('jsonCompare.closeError')" @click="showError.left = false">
                    <svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
                  </button>
                  <div class="error-badge">{{ $t('jsonCompare.lineColShort', { line: lintErrors.left.line, column: lintErrors.left.column }) }}</div>
                  <pre class="error-message">{{ lintErrors.left.message }}</pre>
                </div>
              </Transition>
            </div>
          </div>

          <!-- Middle merged diff view (gseen #diff-view) -->
          <div class="flex h-[420px] min-h-0 flex-1 flex-col border-y border-slate-200 dark:border-slate-700 lg:h-auto lg:w-[34%] lg:flex-none lg:border-x lg:border-y-0">
            <div class="pane-bar">
              <div class="flex min-w-0 items-center gap-2">
                <span class="pane-title">{{ $t('jsonCompare.diffResultLabel') }}</span>
              </div>
              <div class="flex items-center gap-1">
                <button
                  type="button"
                  class="pane-link-btn"
                  :class="onlyChanges ? 'text-emerald-700 dark:text-emerald-300 font-semibold' : ''"
                  @click="onlyChanges = !onlyChanges"
                >
                  {{ onlyChanges ? $t('jsonCompare.showAllLines') : $t('jsonCompare.onlyChanges') }}
                </button>
              </div>
            </div>
            <div class="relative min-h-0 flex-1 bg-white dark:bg-[#202a27]" dir="ltr">
              <!-- gseen #diff-view floating buttons: Diff (refresh) + Cancel diff -->
              <div class="action-rail">
                <button
                  type="button"
                  class="rail-btn relative"
                  :class="diffStale ? 'border-amber-400 text-amber-600 ring-2 ring-amber-300/60 dark:text-amber-300' : 'text-emerald-700 dark:text-emerald-300'"
                  :title="$t('jsonCompare.refreshDiffTooltip')"
                  :aria-label="$t('jsonCompare.refreshDiff')"
                  @click="startDiff()"
                >
                  <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M21 12a9 9 0 1 1-2.64-6.36M21 3v6h-6" />
                  </svg>
                  <span v-if="diffStale" class="absolute right-1 top-1 h-2 w-2 rounded-full bg-amber-500" />
                </button>
                <button
                  type="button"
                  class="rail-btn"
                  :title="$t('jsonCompare.cancelDiffTooltip')"
                  :aria-label="$t('jsonCompare.cancelDiff')"
                  @click="cancelDiff"
                >
                  <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M18 6 6 18M6 6l12 12" />
                  </svg>
                </button>
                <button
                  type="button"
                  class="rail-btn"
                  :title="$t('jsonCompare.copyPatch')"
                  :aria-label="$t('jsonCompare.copyPatch')"
                  @click="copyPatch"
                >
                  <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                    <rect x="9" y="9" width="12" height="12" rx="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                  </svg>
                </button>
              </div>

              <div
                ref="diffScrollEl"
                class="diff-scroll h-full w-full overflow-auto font-mono text-[12px] leading-[24px]"
                @scroll.passive="onDiffScroll"
              >
                <div class="relative" :style="{ height: `${displayItems.length * ROW_HEIGHT}px`, width: `${innerContentWidth}px`, minWidth: '100%' }">
                  <template v-for="item in visibleDisplayItems" :key="item.key">
                    <!-- Unchanged collapsed gap -->
                    <div
                      v-if="item.kind === 'gap'"
                      class="absolute left-0 flex w-full cursor-pointer items-center select-none border-y border-dashed border-slate-200 bg-slate-50/95 text-[11px] text-slate-500 hover:bg-emerald-50 hover:text-emerald-800 dark:border-slate-700 dark:bg-[#1a2320]/95 dark:text-slate-400 dark:hover:bg-emerald-950/40"
                      :style="{ top: `${item.top}px`, height: `${ROW_HEIGHT}px` }"
                      @click="expandGap(item.id)"
                    >
                      <span class="w-10 shrink-0 border-r border-slate-200 bg-slate-100/80 text-center dark:border-slate-700/70 dark:bg-[#19211e]">⋯</span>
                      <span class="w-10 shrink-0 border-r border-slate-200 bg-slate-100/80 dark:border-slate-700/70 dark:bg-[#19211e]" />
                      <span class="w-5 shrink-0" />
                      <span class="pl-2 font-sans">{{ $t('jsonCompare.unchangedLines', { count: item.count }) }}</span>
                    </div>
                    <!-- Diff row -->
                    <div
                      v-else
                      class="absolute left-0 flex w-full whitespace-pre hover:bg-slate-100/60 dark:hover:bg-white/[0.04]"
                      :class="rowBgClass(item.row.type)"
                      :style="{ top: `${item.top}px`, height: `${ROW_HEIGHT}px` }"
                    >
                      <span class="w-10 shrink-0 select-none border-r border-slate-200/80 bg-slate-50/80 pr-1.5 text-right text-[10px] leading-[24px] text-slate-400 dark:border-slate-700/50 dark:bg-[#1a2320]/90 dark:text-slate-500">
                        {{ item.row.leftLine ?? '' }}
                      </span>
                      <span class="w-10 shrink-0 select-none border-r border-slate-200/80 bg-slate-50/80 pr-1.5 text-right text-[10px] leading-[24px] text-slate-400 dark:border-slate-700/50 dark:bg-[#1a2320]/90 dark:text-slate-500">
                        {{ item.row.rightLine ?? '' }}
                      </span>
                      <span
                        class="w-5 shrink-0 select-none text-center font-semibold"
                        :class="item.row.type === 'insert' ? 'text-emerald-700 dark:text-emerald-400' : item.row.type === 'delete' ? 'text-red-700 dark:text-red-400' : item.row.type === 'modified' ? 'text-amber-600 dark:text-amber-400' : 'text-transparent'"
                      >{{ item.row.type === 'insert' ? '+' : item.row.type === 'delete' ? '-' : item.row.type === 'modified' ? '卤' : ' ' }}</span>
                      <span class="pr-10 text-slate-800 dark:text-[#e4f0d5]"><template v-for="(token, ti) in item.row.tokens" :key="ti"><del v-if="token.type === 'delete'" class="diff-del">{{ token.text }}</del><ins v-else-if="token.type === 'insert'" class="diff-ins">{{ token.text }}</ins><span v-else>{{ token.text }}</span></template></span>
                    </div>
                  </template>
                </div>
              </div>

              <!-- Identical banner -->
              <div
                v-if="diffResult?.identical"
                class="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full border border-emerald-200 bg-emerald-50/95 px-3.5 py-1 text-xs font-medium text-emerald-800 shadow dark:border-emerald-800 dark:bg-emerald-950/95 dark:text-emerald-200"
              >
                {{ $t('jsonCompare.identical') }}
              </div>
            </div>
            <!-- Legend footer like a real merge view -->
            <div class="flex h-7 shrink-0 items-center gap-3 border-t border-slate-200 bg-slate-50 px-3 text-[11px] text-slate-500 dark:border-slate-700 dark:bg-[#18201d] dark:text-slate-400">
              <span class="inline-flex items-center gap-1"><del class="diff-del">text</del> {{ $t('jsonCompare.removed') }}</span>
              <span class="inline-flex items-center gap-1"><ins class="diff-ins">text</ins> {{ $t('jsonCompare.added') }}</span>
              <span class="ml-auto hidden sm:inline">{{ $t('jsonCompare.linesCount', { count: diffResult?.rows.length || 0 }) }}</span>
            </div>
          </div>

          <!-- Right editor B -->
          <div class="flex h-[240px] min-h-0 flex-col lg:h-auto lg:w-[33%] lg:shrink-0">
            <div class="pane-bar">
              <div class="flex min-w-0 items-center gap-2">
                <span class="pane-title">{{ $t('jsonCompare.modifiedLabel') }}</span>
                <span class="status-pill" :class="lintStatusClass('right')">{{ lintStatusText('right') }}</span>
              </div>
              <div class="flex items-center gap-1">
                <button type="button" class="pane-link-btn" @click="copySide('right')">{{ copiedSide === 'right' ? $t('jsonCompare.copied') : $t('jsonCompare.copy') }}</button>
                <button type="button" class="pane-link-btn" @click="downloadSide('right')">{{ $t('jsonCompare.download') }}</button>
              </div>
            </div>
            <div class="relative min-h-0 flex-1 bg-[#202a27]" dir="ltr">
              <CodeMirrorEditor
                ref="rightEditorRef"
                v-model="rightJson"
                language="json"
                :theme="editorTheme"
                :line-wrapping="wrapLines"
                :diff-ranges="diffResult?.rightRanges || []"
                :error-line="errorLine.right"
                :placeholder="$t('jsonCompare.placeholderRight')"
              />
              <div class="action-rail">
                <button type="button" class="rail-btn rail-btn-main" :class="railStateClass('right')" :title="$t('jsonCompare.lintTooltip')" :aria-label="$t('jsonCompare.lint')" @click="lintSide('right')">
                  <svg v-if="lintStates.right === 'error'" class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
                  <svg v-else class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 4.5 4.5L19 7" /></svg>
                </button>
                <button type="button" class="rail-btn" :title="$t('jsonCompare.copy')" :aria-label="$t('jsonCompare.copy')" @click="copySide('right')">
                  <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="12" height="12" rx="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" /></svg>
                </button>
              </div>

              <Transition name="bubble">
                <div v-if="lintErrors.right && showError.right" class="error-bubble" role="alert">
                  <button type="button" class="error-close" :title="$t('jsonCompare.closeError')" :aria-label="$t('jsonCompare.closeError')" @click="showError.right = false">
                    <svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
                  </button>
                  <div class="error-badge">{{ $t('jsonCompare.lineColShort', { line: lintErrors.right.line, column: lintErrors.right.column }) }}</div>
                  <pre class="error-message">{{ lintErrors.right.message }}</pre>
                </div>
              </Transition>
            </div>
          </div>
        </div>
      </div>

      <!-- Field-level summary drawer (collapsible) -->
      <div v-if="showFieldPanel" class="flex max-h-64 flex-col border-t border-slate-200 bg-white dark:border-slate-700 dark:bg-[#1d2623]">
        <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-3 py-2 dark:border-slate-800">
          <div class="flex flex-wrap items-center gap-1.5">
            <button
              v-for="filter in diffFilters"
              :key="filter.value"
              type="button"
              class="rounded-md px-2.5 py-1 text-xs font-medium transition"
              :class="activeFilter === filter.value
                ? 'bg-slate-900 text-white dark:bg-emerald-600 dark:text-white'
                : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'"
              @click="activeFilter = filter.value"
            >
              {{ $t(filter.labelKey) }}
              <span class="ml-1 opacity-75">{{ filterCounts[filter.value] }}</span>
            </button>
          </div>
          <button type="button" class="text-xs text-slate-500 hover:text-slate-900 dark:hover:text-white" @click="showFieldPanel = false">
            ✓          </button>
        </div>
        <div class="overflow-auto">
          <div v-if="!fieldSummary.bothValid" class="px-4 py-4 text-xs text-slate-500 dark:text-slate-400">
            {{ $t('jsonCompare.fieldChangesInvalid') }}
          </div>
          <div v-else-if="!filteredFieldItems.length" class="px-4 py-4 text-xs text-slate-500 dark:text-slate-400">
            {{ $t('jsonCompare.fieldChangesEmpty') }}
          </div>
          <table v-else class="w-full border-collapse text-left text-xs">
            <tbody>
              <tr
                v-for="(item, idx) in filteredFieldItems"
                :key="`${item.path}-${idx}`"
                class="cursor-pointer border-b border-slate-100 last:border-b-0 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/60"
                :title="item.path"
                @click="copyFieldPath(item.path)"
              >
                <td class="w-24 px-3 py-1.5 align-top">
                  <span
                    class="inline-flex rounded px-1.5 py-0.5 text-[10px] font-semibold"
                    :class="item.type === 'added'
                      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                      : item.type === 'removed'
                        ? 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300'
                        : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'"
                  >{{ $t(`jsonCompare.${item.type}`) }}</span>
                </td>
                <td class="px-2 py-1.5 align-top font-mono font-semibold text-slate-800 dark:text-slate-100">
                  {{ item.path }}
                </td>
                <td class="max-w-md truncate px-3 py-1.5 align-top font-mono text-[11px] text-slate-600 dark:text-slate-300">
                  <template v-if="item.type !== 'added'"><span class="rounded bg-red-50 px-1 text-red-700 dark:bg-red-950/60 dark:text-red-300">{{ shortValue(item.before) }}</span></template>
                  <span v-if="item.type === 'modified'" class="mx-1.5 text-slate-400">→</span>
                  <template v-if="item.type !== 'removed'"><span class="rounded bg-emerald-50 px-1 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">{{ shortValue(item.after) }}</span></template>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>

    <!-- Help modal (gseen #tips-and-tricks equivalent) -->
    <Teleport to="body">
      <div v-if="showHelp" class="fixed inset-0 z-[80] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm" @click.self="showHelp = false">
        <div class="max-h-[85vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 text-slate-700 shadow-2xl dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
          <div class="flex items-start justify-between gap-4">
            <h2 class="text-lg font-bold text-slate-900 dark:text-white">{{ $t('jsonCompare.helpTitle') }}</h2>
            <button type="button" class="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-white" :aria-label="$t('jsonCompare.closeError')" @click="showHelp = false">✓</button>
          </div>

          <h3 class="mt-5 text-sm font-semibold text-slate-900 dark:text-white">{{ $t('jsonCompare.helpWorkflowTitle') }}</h3>
          <ul class="mt-2 space-y-2.5 text-sm leading-6">
            <li class="flex gap-2"><span class="font-bold text-emerald-600">1.</span><span>{{ $t('jsonCompare.helpTip1') }}</span></li>
            <li class="flex gap-2"><span class="font-bold text-emerald-600">2.</span><span>{{ $t('jsonCompare.helpTip2') }}</span></li>
            <li class="flex gap-2"><span class="font-bold text-emerald-600">3.</span><span>{{ $t('jsonCompare.helpTip3') }}</span></li>
            <li class="flex gap-2"><span class="font-bold text-emerald-600">4.</span><span>{{ $t('jsonCompare.helpTip4') }}</span></li>
          </ul>

          <h3 class="mt-5 text-sm font-semibold text-slate-900 dark:text-white">{{ $t('jsonCompare.helpShortcutsTitle') }}</h3>
          <dl class="mt-2 divide-y divide-slate-100 rounded-xl border border-slate-200 text-xs dark:divide-slate-800 dark:border-slate-700">
            <div class="flex items-center justify-between gap-3 px-3 py-2">
              <dt>{{ $t('jsonCompare.shortcutLint') }}</dt>
              <dd class="font-mono font-semibold">{{ isMac ? '⌘' : 'Ctrl' }} + Enter</dd>
            </div>
            <div class="flex items-center justify-between gap-3 px-3 py-2">
              <dt>{{ $t('jsonCompare.shortcutDiff') }}</dt>
              <dd class="font-mono font-semibold">{{ isMac ? '⌘' : 'Ctrl' }} + Shift + D</dd>
            </div>
            <div class="flex items-center justify-between gap-3 px-3 py-2">
              <dt>{{ $t('jsonCompare.shortcutTab') }}</dt>
              <dd class="font-mono font-semibold">Tab / Shift + Tab</dd>
            </div>
            <div class="flex items-center justify-between gap-3 px-3 py-2">
              <dt>{{ $t('jsonCompare.shortcutEsc') }}</dt>
              <dd class="font-mono font-semibold">Esc</dd>
            </div>
          </dl>
        </div>
      </div>

      <!-- URL fetch modal -->
      <div v-if="showUrlModal" class="fixed inset-0 z-[80] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm" @click.self="!urlLoading && (showUrlModal = false)">
        <form class="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-700 dark:bg-slate-900" @submit.prevent="submitUrlModal">
          <div class="flex items-center justify-between">
            <h2 class="text-base font-bold text-slate-900 dark:text-white">{{ $t('jsonCompare.urlTitle') }}</h2>
            <button type="button" class="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800" :aria-label="$t('jsonCompare.closeError')" @click="showUrlModal = false">✓</button>
          </div>
          <div class="mt-4 flex gap-2" dir="ltr">
            <button
              type="button"
              class="flex-1 rounded-lg border px-3 py-1.5 text-xs font-medium transition"
              :class="urlTarget === 'left' ? 'border-emerald-600 bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200' : 'border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300'"
              @click="urlTarget = 'left'"
            >{{ $t('jsonCompare.originalLabel') }}</button>
            <button
              type="button"
              class="flex-1 rounded-lg border px-3 py-1.5 text-xs font-medium transition"
              :class="urlTarget === 'right' ? 'border-emerald-600 bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200' : 'border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300'"
              @click="urlTarget = 'right'"
            >{{ $t('jsonCompare.modifiedLabel') }}</button>
          </div>
          <input
            v-model="urlInput"
            type="url"
            required
            dir="ltr"
            :placeholder="$t('jsonCompare.urlPlaceholder')"
            class="mt-4 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 font-mono text-sm text-slate-900 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          />
          <p v-if="urlError" class="mt-2 text-xs text-red-600 dark:text-red-400">{{ urlError }}</p>
          <div class="mt-5 flex justify-end gap-2">
            <button type="button" class="rounded-xl px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800" :disabled="urlLoading" @click="showUrlModal = false">
              {{ $t('jsonCompare.feedbackCancel') }}
            </button>
            <button type="submit" class="rounded-xl bg-emerald-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:opacity-60" :disabled="urlLoading">
              {{ urlLoading ? $t('jsonCompare.urlLoading') : $t('jsonCompare.urlLoad') }}
            </button>
          </div>
        </form>
      </div>

      <input ref="fileInputEl" type="file" accept=".json,application/json,text/plain,.txt" class="hidden" @change="onFilePicked" />
      <!-- Toast -->
      <Transition name="toast">
        <div v-if="toastText" class="fixed bottom-6 left-1/2 z-[90] -translate-x-1/2 rounded-full bg-slate-900/95 px-4 py-2 text-xs font-medium text-white shadow-xl ring-1 ring-white/10 dark:bg-emerald-600" dir="ltr">
          {{ toastText }}
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { useI18n, useRoute } from '#imports'
import CodeMirrorEditor from '~/components/CodeMirrorEditor.vue'
import {
  buildMergedDiff,
  buildUnifiedDiff,
  lintJsonText,
  parseJsonStrict,
  summarizeFieldDiffs,
  type FieldDiff,
  type MergedDiffResult,
  type MergedRowType
} from '~/utils/jsonDiff'
import { getToolFaq } from '~/data/tool-content'

type WorkbenchMode = 'single' | 'split' | 'diff'
type Side = 'left' | 'right'

interface SideError {
  message: string
  snippet?: string
  line: number
  column: number
  tokenLength: number
}

const STORAGE_KEY = 'onlitools.json-compare.v2'
const ROW_HEIGHT = 24

const { t } = useI18n()
const route = useRoute()
const { trackSuccess, trackError, trackOneClick, trackStart } = useToolAnalytics('json-compare')

const DEFAULT_SAMPLE_LEFT = {
  company: 'OnliTool',
  version: '2.3.0',
  features: ['JSON', 'Format'],
  limits: { maxDepth: 32, legacyMode: true },
  settings: { darkMode: true, autoSave: false, timezone: 'UTC' }
}
const DEFAULT_SAMPLE_RIGHT = {
  company: 'OnliTool',
  version: '2.4.0',
  features: ['JSON', 'Format', 'Compare'],
  limits: { maxDepth: 64 },
  settings: { darkMode: false, autoSave: true, timezone: 'UTC+8' }
}

const mode = ref<WorkbenchMode>('split')
const leftJson = ref(JSON.stringify(DEFAULT_SAMPLE_LEFT, null, 2))
const rightJson = ref(JSON.stringify(DEFAULT_SAMPLE_RIGHT, null, 2))

const indentSize = ref(2)
const sortKeys = ref(false)
const wrapLines = ref(false)
const onlyChanges = ref(true)
const showFieldPanel = ref(false)
const activeFilter = ref<'all' | 'modified' | 'added' | 'removed'>('all')
const isFullscreen = ref(false)
const showHelp = ref(false)
const isMac = ref(false)
const isDesktop = ref(false)

const editorTheme = ref<'light' | 'dark'>('light')
const copiedSide = ref<Side | ''>('')
let copiedTimer: ReturnType<typeof setTimeout> | null = null
let themeObserver: MutationObserver | null = null
let persistTimer: ReturnType<typeof setTimeout> | null = null
let toastTimer: ReturnType<typeof setTimeout> | null = null
let viewportObserver: ResizeObserver | null = null

const leftEditorRef = ref<{ revealLine: (line: number, col?: number, len?: number) => void } | null>(null)
const rightEditorRef = ref<{ revealLine: (line: number, col?: number, len?: number) => void } | null>(null)
const diffScrollEl = ref<HTMLElement | null>(null)

const lintStates = reactive<Record<Side, 'idle' | 'success' | 'error'>>({ left: 'idle', right: 'idle' })
const lintErrors = reactive<Record<Side, SideError | null>>({ left: null, right: null })
const showError = reactive<Record<Side, boolean>>({ left: false, right: false })
const errorLine = reactive<Record<Side, number | null>>({ left: null, right: null })
const fetching = reactive<Record<Side, boolean>>({ left: false, right: false })
const lintSeq: Record<Side, number> = { left: 0, right: 0 }
const suppressErrorClear: Record<Side, boolean> = { left: false, right: false }

const diffResult = ref<MergedDiffResult | null>(null)
const lastDiffInputs = ref<{ left: string; right: string } | null>(null)
const activeChangeIndex = ref(0)

const diffStale = computed(() => {
  if (!lastDiffInputs.value) return false
  return leftJson.value !== lastDiffInputs.value.left || rightJson.value !== lastDiffInputs.value.right
})

// URL modal
const showUrlModal = ref(false)
const urlTarget = ref<Side>('right')
const urlInput = ref('')
const urlLoading = ref(false)
const urlError = ref('')

// Toast
const toastText = ref('')

// Split drag ratio
const splitPercent = ref(50)

const diffFilters = [
  { labelKey: 'jsonCompare.all', value: 'all' as const },
  { labelKey: 'jsonCompare.modified', value: 'modified' as const },
  { labelKey: 'jsonCompare.added', value: 'added' as const },
  { labelKey: 'jsonCompare.removed', value: 'removed' as const }
]

/* ------------------------------------------------------------------ *
 * Live semantic field summary
 * ------------------------------------------------------------------ */

const fieldSummary = computed(() => {
  const l = leftJson.value.trim()
  const r = rightJson.value.trim()
  if (!l || !r || l.length + r.length > 4_000_000) {
    return { items: [] as FieldDiff[], added: 0, removed: 0, modified: 0, total: 0, bothValid: false }
  }
  const pl = parseJsonStrict(l)
  const pr = parseJsonStrict(r)
  if (!pl.ok || !pr.ok) {
    return { items: [] as FieldDiff[], added: 0, removed: 0, modified: 0, total: 0, bothValid: false }
  }
  const summary = summarizeFieldDiffs(pl.value, pr.value)
  return { ...summary, bothValid: true }
})

const filterCounts = computed(() => ({
  all: fieldSummary.value.total,
  modified: fieldSummary.value.modified,
  added: fieldSummary.value.added,
  removed: fieldSummary.value.removed
}))

const filteredFieldItems = computed(() => {
  if (activeFilter.value === 'all') return fieldSummary.value.items
  return fieldSummary.value.items.filter((item) => item.type === activeFilter.value)
})

function shortValue(value: unknown): string {
  let s: string
  try {
    s = JSON.stringify(value)
  } catch {
    s = String(value)
  }
  if (s === undefined) s = 'undefined'
  return s.length > 80 ? `${s.slice(0, 77)}…` : s
}

const summaryText = computed(() => {
  if (mode.value === 'diff' && diffResult.value?.identical) return t('jsonCompare.identical')
  if (!fieldSummary.value.bothValid) {
    if (!leftJson.value.trim() || !rightJson.value.trim()) return t('jsonCompare.fieldChangesInvalid')
    return leftJson.value === rightJson.value ? t('jsonCompare.identical') : t('jsonCompare.fieldChangesInvalid')
  }
  const { total, modified, added, removed } = fieldSummary.value
  return total === 0
    ? t('jsonCompare.identical')
    : t('jsonCompare.changedSummary', { total, modified, added, removed })
})

const summaryPillClass = computed(() => {
  if (!fieldSummary.value.bothValid) return 'bg-slate-400'
  return fieldSummary.value.total === 0 ? 'bg-emerald-500' : 'bg-amber-500'
})

/* ------------------------------------------------------------------ *
 * Lint & error bubble workflow (gseen Lint Me!)
 * ------------------------------------------------------------------ */

function isHttpUrl(text: string): boolean {
  return /^https?:\/\/\S+$/i.test(text.trim())
}

function extractFetchErrorMessage(err: unknown): string {
  const e = err as { data?: { statusMessage?: string; message?: string }; statusMessage?: string; message?: string }
  return e?.data?.statusMessage || e?.data?.message || e?.statusMessage || e?.message || String(err)
}

async function fetchRemoteText(url: string): Promise<string> {
  const res = await $fetch<{ ok: boolean; text: string }>('/api/json-fetch', {
    query: { url }
  })
  return res.text
}

function applyLintResult(side: Side, raw: string): boolean {
  const res = lintJsonText(raw, { indent: indentSize.value, sortKeys: sortKeys.value })
  const target = side === 'left' ? leftJson : rightJson
  suppressErrorClear[side] = true
  target.value = res.formatted

  if (res.ok) {
    lintStates[side] = 'success'
    lintErrors[side] = null
    showError[side] = false
    errorLine[side] = null
    nextTick(() => { suppressErrorClear[side] = false })
    return true
  }

  lintStates[side] = 'error'
  lintErrors[side] = {
    message: res.message,
    snippet: res.snippet,
    line: res.line,
    column: res.column,
    tokenLength: res.tokenLength
  }
  showError[side] = true
  // Point error highlight to the line in the best-effort formatted editor content
  errorLine[side] = res.line
  nextTick(() => {
    suppressErrorClear[side] = false
    getEditorRef(side)?.revealLine(res.line, res.column, res.tokenLength)
  })
  return false
}

async function lintSide(side: Side): Promise<boolean> {
  const seq = ++lintSeq[side]
  const target = side === 'left' ? leftJson : rightJson
  const raw = target.value

  // gseen feature: if editor content is a URL, fetch remote JSON first, then lint
  if (isHttpUrl(raw)) {
    fetching[side] = true
    try {
      const remoteText = await fetchRemoteText(raw.trim())
      if (seq !== lintSeq[side]) return false
      target.value = remoteText
      fetching[side] = false
      const ok = applyLintResult(side, remoteText)
      if (ok) {
        trackSuccess({ action: 'lint_from_url', input_size: remoteText.length })
        showToast(t('jsonCompare.validJson'))
      } else {
        trackError({ action: 'lint_invalid_json' })
      }
      return ok
    } catch (err) {
      if (seq !== lintSeq[side]) return false
      fetching[side] = false
      lintStates[side] = 'error'
      lintErrors[side] = {
        message: t('jsonCompare.urlFetchError', { message: extractFetchErrorMessage(err) }),
        line: 0,
        column: 0,
        tokenLength: 0
      }
      showError[side] = true
      trackError({ action: 'url_fetch_failed' })
      return false
    }
  }

  fetching[side] = false
  const ok = applyLintResult(side, raw)
  if (ok) trackSuccess({ action: 'lint_success', input_size: raw.length })
  else trackError({ action: 'lint_invalid_json' })
  return ok
}

function getEditorRef(side: Side) {
  return side === 'left' ? leftEditorRef.value : rightEditorRef.value
}

function jumpToError(side: Side) {
  const err = lintErrors[side]
  if (!err || err.line <= 0) return
  showError[side] = true
  errorLine[side] = err.line
  nextTick(() => {
    getEditorRef(side)?.revealLine(err.line, err.column, err.tokenLength)
  })
}

function railStateClass(side: Side) {
  if (lintStates[side] === 'success') return 'rail-btn-success'
  if (lintStates[side] === 'error') return 'rail-btn-error'
  return ''
}

function lintStatusClass(side: Side) {
  if (lintStates[side] === 'success') return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300'
  if (lintStates[side] === 'error') return 'bg-red-100 text-red-700 dark:bg-red-950/80 dark:text-red-300'
  return 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
}

function lintStatusText(side: Side) {
  if (fetching[side]) return t('jsonCompare.urlLoading')
  if (lintStates[side] === 'success') return t('jsonCompare.validJson')
  if (lintStates[side] === 'error' && lintErrors[side]?.line) {
    return t('jsonCompare.errorAtLine', { line: lintErrors[side]!.line, col: lintErrors[side]!.column })
  }
  if (lintStates[side] === 'error') return t('jsonCompare.invalidJson', { message: lintErrors[side]?.message || '' })
  return '—'
}

// Reset error highlight when the user edits the offending document (not when lint formats it)
watch(leftJson, () => {
  if (suppressErrorClear.left) return
  if (lintStates.left === 'error') {
    errorLine.left = null
    lintStates.left = 'idle'
  }
})
watch(rightJson, () => {
  if (suppressErrorClear.right) return
  if (lintStates.right === 'error') {
    errorLine.right = null
    lintStates.right = 'idle'
  }
})

/* ------------------------------------------------------------------ *
 * Mode transitions (gseen Single -> Split -> Diff, Cancel diff, Reset)
 * ------------------------------------------------------------------ */

async function setModeSingle() {
  mode.value = 'single'
  trackOneClick({ action: 'mode_single' })
}

async function setModeSplit() {
  mode.value = 'split'
  trackOneClick({ action: 'mode_split' })
}

function enterSplitFromSingle(source: Side) {
  // Keep current JSON on its side, leave the other side ready for pasting
  mode.value = 'split'
  trackOneClick({ action: 'split_view_button', side: source })
}

function cancelDiff() {
  mode.value = 'split'
  trackOneClick({ action: 'cancel_diff' })
}

async function startDiff(options: { raw?: boolean } = {}) {
  trackStart({ action: options.raw ? 'diff_raw' : 'diff' })

  // Resolve URLs in either pane first (if user pasted a URL instead of JSON)
  for (const side of ['left', 'right'] as Side[]) {
    const val = side === 'left' ? leftJson.value : rightJson.value
    if (isHttpUrl(val)) {
      await lintSide(side)
    }
  }

  if (!options.raw) {
    const okLeft = await lintSide('left')
    const okRight = await lintSide('right')
    if (!okLeft || !okRight) {
      // Focus the first invalid pane so user sees its bubble immediately
      const badSide: Side = !okLeft ? 'left' : 'right'
      showError[badSide] = true
      showToast(t('jsonCompare.parseFailedSide', { side: badSide === 'left' ? t('jsonCompare.leftSideName') : t('jsonCompare.rightSideName') }))
      return
    }
  } else {
    showError.left = false
    showError.right = false
    errorLine.left = null
    errorLine.right = null
  }
  activeChangeIndex.value = 0

  const a = leftJson.value
  const b = rightJson.value
  const t0 = performance.now()
  diffResult.value = buildMergedDiff(a, b)
  lastDiffInputs.value = { left: a, right: b }
  expandedGaps.value = new Set()
  mode.value = 'diff'

  nextTick(() => {
    if (diffScrollEl.value) {
      diffScrollEl.value.scrollTop = 0
      diffScrollTop.value = 0
      updateDiffViewport()
    }
    // Scroll to the first difference so user lands right on the action
    if (diffResult.value && !diffResult.value.identical) {
      const firstChanged = displayItems.value.findIndex((it) => it.kind === 'row' && it.row.type !== 'equal')
      if (firstChanged > 0 && diffScrollEl.value) {
        const targetTop = Math.max(0, (firstChanged - 4) * ROW_HEIGHT)
        diffScrollEl.value.scrollTop = targetTop
        diffScrollTop.value = targetTop
      }
    }
  })

  trackSuccess({
    action: 'diff_completed',
    duration_ms: Math.round(performance.now() - t0),
    identical: diffResult.value.identical
  })
}

function resetSide(side: Side) {
  ++lintSeq[side]
  if (side === 'left') {
    leftJson.value = ''
  } else {
    rightJson.value = ''
  }
  lintStates[side] = 'idle'
  lintErrors[side] = null
  showError[side] = false
  errorLine[side] = null
  fetching[side] = false
  nextTick(() => getEditorRef(side)?.revealLine(1, 1, 0))
  trackOneClick({ action: 'reset', side })
}

function toggleSortKeys() {
  sortKeys.value = !sortKeys.value
  // Re-format already-valid sides immediately so user sees sorted keys
  for (const side of ['left', 'right'] as Side[]) {
    const val = side === 'left' ? leftJson.value : rightJson.value
    if (val.trim() && lintJsonText(val).ok) applyLintResult(side, val)
  }
  trackOneClick({ action: 'toggle_sort_keys', enabled: sortKeys.value })
}

function loadSample(switchToDiff = false) {
  leftJson.value = JSON.stringify(DEFAULT_SAMPLE_LEFT, null, indentSize.value)
  rightJson.value = JSON.stringify(DEFAULT_SAMPLE_RIGHT, null, indentSize.value)
  lintStates.left = 'success'
  lintStates.right = 'success'
  lintErrors.left = null
  lintErrors.right = null
  showError.left = false
  showError.right = false
  errorLine.left = null
  errorLine.right = null
  if (switchToDiff || mode.value === 'diff') startDiff()
  trackOneClick({ action: 'load_sample' })
}

function swapSides() {
  const tmp = leftJson.value
  leftJson.value = rightJson.value
  rightJson.value = tmp
  const tmpState = lintStates.left
  lintStates.left = lintStates.right
  lintStates.right = tmpState
  lintErrors.left = null
  lintErrors.right = null
  showError.left = false
  showError.right = false
  errorLine.left = null
  errorLine.right = null
  if (mode.value === 'diff') startDiff({ raw: true })
  trackOneClick({ action: 'swap_sides' })
}

function copySideToSide(from: Side) {
  if (from === 'left') rightJson.value = leftJson.value
  else leftJson.value = rightJson.value
  showToast(t('jsonCompare.copied'))
}

/* ------------------------------------------------------------------ *
 * Copy / paste / download / patch export
 * ------------------------------------------------------------------ */

function showToast(message: string) {
  toastText.value = message
  if (toastTimer) clearTimeout(toastTimer)
  toastTimer = setTimeout(() => {
    toastText.value = ''
  }, 2200)
}

async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    try {
      const ta = document.createElement('textarea')
      ta.value = text
      ta.style.position = 'fixed'
      ta.style.opacity = '0'
      document.body.appendChild(ta)
      ta.select()
      const ok = document.execCommand('copy')
      document.body.removeChild(ta)
      return ok
    } catch {
      return false
    }
  }
}

async function copySide(side: Side) {
  const text = side === 'left' ? leftJson.value : rightJson.value
  if (!text) {
    showToast(t('jsonCompare.nothingToCopy'))
    return
  }
  if (await copyToClipboard(text)) {
    copiedSide.value = side
    if (copiedTimer) clearTimeout(copiedTimer)
    copiedTimer = setTimeout(() => { copiedSide.value = '' }, 1600)
    trackOneClick({ action: 'copy_json', side })
  }
}

async function copyFieldPath(path: string) {
  if (await copyToClipboard(path)) showToast(t('jsonCompare.pathCopied', { path }))
}

async function pasteInto(side: Side) {
  try {
    const text = await navigator.clipboard.readText()
    if (side === 'left') leftJson.value = text
    else rightJson.value = text
  } catch {
    showToast(`${t('jsonCompare.paste')}: Ctrl+V / Cmd+V`)
  }
}

function downloadText(filename: string, content: string, mime = 'application/json;charset=utf-8') {
  const blob = new Blob([content], { type: mime })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

function downloadSide(side: Side) {
  const content = side === 'left' ? leftJson.value : rightJson.value
  if (!content) {
    showToast(t('jsonCompare.nothingToCopy'))
    return
  }
  downloadText(side === 'left' ? 'original.json' : 'modified.json', content)
  trackOneClick({ action: 'download_json', side })
}

const uploadTarget = ref<Side>('left')
const fileInputEl = ref<HTMLInputElement | null>(null)
function triggerUpload(side: Side) {
  uploadTarget.value = side
  fileInputEl.value?.click()
}
async function onFilePicked(e: Event) {
  const input = e.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file) return
  try {
    const text = await file.text()
    if (uploadTarget.value === 'left') leftJson.value = text
    else rightJson.value = text
    await lintSide(uploadTarget.value)
    trackOneClick({ action: 'upload_json', side: uploadTarget.value })
  } catch {
    showToast(t('jsonCompare.urlFetchError', { message: file.name }))
  }
}

function minifySide(side: Side) {
  const target = side === 'left' ? leftJson : rightJson
  const raw = target.value
  if (!raw.trim()) return
  const parsed = parseJsonStrict(raw)
  if (parsed.ok) {
    target.value = stringifyValue(parsed.value, { minify: true, sortKeys: sortKeys.value })
    lintStates[side] = 'success'
    lintErrors[side] = null
    showError[side] = false
    errorLine[side] = null
    trackOneClick({ action: 'minify_json', side })
  } else {
    applyLintResult(side, raw)
  }
}

function getUnifiedPatch(): string {
  return buildUnifiedDiff(leftJson.value, rightJson.value)
}

async function copyPatch() {
  const patch = getUnifiedPatch()
  if (!patch) {
    showToast(t('jsonCompare.identical'))
    return
  }
  if (await copyToClipboard(patch)) {
    showToast(t('jsonCompare.patchCopied'))
    trackOneClick({ action: 'copy_patch' })
  }
}

function downloadPatch() {
  const patch = getUnifiedPatch()
  if (!patch) return
  downloadText('changes.diff', patch, 'text/plain;charset=utf-8')
  trackOneClick({ action: 'download_patch' })
}

/* ------------------------------------------------------------------ *
 * URL fetch modal
 * ------------------------------------------------------------------ */

function openUrlModal(target: Side) {
  urlTarget.value = target
  urlInput.value = ''
  urlError.value = ''
  showUrlModal.value = true
}

async function submitUrlModal() {
  const url = urlInput.value.trim()
  if (!url || urlLoading.value) return
  urlLoading.value = true
  urlError.value = ''
  try {
    const remoteText = await fetchRemoteText(url)
    if (urlTarget.value === 'left') leftJson.value = remoteText
    else rightJson.value = remoteText
    showUrlModal.value = false
    await lintSide(urlTarget.value)
  } catch (err) {
    urlError.value = t('jsonCompare.urlFetchError', { message: extractFetchErrorMessage(err) })
  } finally {
    urlLoading.value = false
  }
}

/* ------------------------------------------------------------------ *
 * Middle merged diff virtualized rendering
 * ------------------------------------------------------------------ */

interface DisplayRowItem {
  kind: 'row'
  key: string
  top: number
  row: MergedDiffResult['rows'][number]
  units: number
}

interface DisplayGapItem {
  kind: 'gap'
  id: string
  key: string
  top: number
  count: number
  units: number
}

type DisplayItem = DisplayRowItem | DisplayGapItem

const expandedGaps = ref<Set<string>>(new Set())
const diffScrollTop = ref(0)
const diffViewportHeight = ref(500)

function countUnits(text: string): number {
  let n = 0
  for (let i = 0; i < text.length; i += 1) n += text.charCodeAt(i) > 255 ? 2 : 1
  return n
}


const changeAnchors = computed(() => {
  if (!diffResult.value) return [] as Array<{ top: number; leftLine: number | null; rightLine: number | null }>
  const rows = diffResult.value.rows
  const context = 2
  const anchors: Array<{ top: number; leftLine: number | null; rightLine: number | null }> = []
  let displayIdx = 0
  let i = 0
  while (i < rows.length) {
    if (rows[i].type !== 'equal') {
      anchors.push({ top: displayIdx * ROW_HEIGHT, leftLine: rows[i].leftLine, rightLine: rows[i].rightLine })
      while (i < rows.length && rows[i].type !== 'equal') { displayIdx += 1; i += 1 }
      continue
    }
    let j = i
    while (j < rows.length && rows[j].type === 'equal') j += 1
    const runLen = j - i
    const id = `g-${i}-${j}`
    if (onlyChanges.value && runLen > context * 2 + 1 && !expandedGaps.value.has(id)) {
      displayIdx += context + 1 + context
    } else {
      displayIdx += runLen
    }
    i = j
  }
  return anchors
})

function scrollToChange(index: number) {
  const anchors = changeAnchors.value
  if (!anchors.length) return
  const total = anchors.length
  const next = ((index % total) + total) % total
  activeChangeIndex.value = next
  const anchor = anchors[next]
  if (diffScrollEl.value) {
    const targetTop = Math.max(0, anchor.top - diffViewportHeight.value / 2 + ROW_HEIGHT / 2)
    diffScrollEl.value.scrollTop = targetTop
    diffScrollTop.value = targetTop
  }
  if (anchor.leftLine) leftEditorRef.value?.revealLine(anchor.leftLine, 1, 0)
  if (anchor.rightLine) rightEditorRef.value?.revealLine(anchor.rightLine, 1, 0)
}
function nextChange() { scrollToChange(activeChangeIndex.value + 1) }
function prevChange() { scrollToChange(activeChangeIndex.value - 1) }
const displayItems = computed<DisplayItem[]>(() => {
  const rows = diffResult.value?.rows || []
  const items: DisplayItem[] = []
  const context = 2
  const expanded = expandedGaps.value

  const pushRow = (row: MergedDiffResult['rows'][number], index: number) => {
    const units = row.tokens.reduce((acc, t) => acc + countUnits(t.text), 0)
    items.push({ kind: 'row', key: `r-${index}`, top: items.length * ROW_HEIGHT, row, units })
  }

  if (!onlyChanges.value || rows.length < 12) {
    rows.forEach(pushRow)
  } else {
    let i = 0
    while (i < rows.length) {
      if (rows[i].type !== 'equal') {
        pushRow(rows[i], i)
        i += 1
        continue
      }
      let j = i
      while (j < rows.length && rows[j].type === 'equal') j += 1
      const runLen = j - i
      const id = `g-${i}-${j}`
      if (runLen > context * 2 + 1 && !expanded.has(id)) {
        for (let k = i; k < i + context; k += 1) pushRow(rows[k], k)
        items.push({
          kind: 'gap',
          id,
          key: id,
          top: items.length * ROW_HEIGHT,
          count: runLen - context * 2,
          units: 40
        })
        for (let k = j - context; k < j; k += 1) pushRow(rows[k], k)
      } else {
        for (let k = i; k < j; k += 1) pushRow(rows[k], k)
      }
      i = j
    }
  }
  return items
})

const innerContentWidth = computed(() => {
  let maxUnits = 20
  for (const item of displayItems.value) {
    if (item.units > maxUnits) maxUnits = item.units
  }
  // ~7.3px per monospace char unit at 12px + gutter (80px) + marker (20px) + padding
  return Math.ceil(maxUnits * 7.4 + 130)
})

const visibleDisplayItems = computed(() => {
  const items = displayItems.value
  const startIdx = Math.max(0, Math.floor(diffScrollTop.value / ROW_HEIGHT) - 20)
  const endIdx = Math.min(items.length, Math.ceil((diffScrollTop.value + diffViewportHeight.value) / ROW_HEIGHT) + 20)
  return items.slice(startIdx, endIdx)
})

function expandGap(id: string) {
  const next = new Set(expandedGaps.value)
  next.add(id)
  expandedGaps.value = next
}

function onDiffScroll(e: Event) {
  diffScrollTop.value = (e.target as HTMLElement).scrollTop
}

function updateDiffViewport() {
  if (diffScrollEl.value) diffViewportHeight.value = diffScrollEl.value.clientHeight || 500
}

function rowBgClass(type: MergedRowType) {
  if (type === 'insert') return 'bg-emerald-50/70 dark:bg-emerald-950/25'
  if (type === 'delete') return 'bg-red-50/80 dark:bg-red-950/25'
  if (type === 'modified') return 'bg-amber-50/40 dark:bg-amber-950/10'
  return ''
}

/* ------------------------------------------------------------------ *
 * Fullscreen & split divider
 * ------------------------------------------------------------------ */

function toggleFullscreen() {
  isFullscreen.value = !isFullscreen.value
  nextTick(updateDiffViewport)
}

function startResizeSplit(e: PointerEvent) {
  e.preventDefault()
  const frame = workbenchEl.value
  if (!frame) return
  const rect = frame.getBoundingClientRect()
  const onMove = (ev: PointerEvent) => {
    const pct = ((ev.clientX - rect.left) / Math.max(1, rect.width)) * 100
    splitPercent.value = Math.min(80, Math.max(20, Math.round(pct * 10) / 10))
  }
  const onUp = () => {
    window.removeEventListener('pointermove', onMove)
    window.removeEventListener('pointerup', onUp)
  }
  window.addEventListener('pointermove', onMove)
  window.addEventListener('pointerup', onUp)
}

const workbenchEl = ref<HTMLElement | null>(null)

/* ------------------------------------------------------------------ *
 * Keyboard shortcuts & global lifecycle
 * ------------------------------------------------------------------ */

function onGlobalKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape') {
    if (showHelp.value) { showHelp.value = false; return }
    if (showUrlModal.value && !urlLoading.value) { showUrlModal.value = false; return }
    if (showError.left || showError.right) { showError.left = false; showError.right = false; return }
    if (isFullscreen.value) { isFullscreen.value = false; return }
  }

  const mod = e.ctrlKey || e.metaKey
  if (mod && e.key === 'Enter') {
    e.preventDefault()
    if (mode.value === 'diff') startDiff()
    else if (mode.value === 'single') lintSide('left')
    else { lintSide('left'); lintSide('right') }
  } else if (mod && e.shiftKey && e.key.toLowerCase() === 'd') {
    e.preventDefault()
    startDiff()
  }
}

function handleResize() {
  isDesktop.value = window.innerWidth >= 768
  updateDiffViewport()
}

watch([leftJson, rightJson, mode, indentSize, sortKeys], () => {
  if (typeof window === 'undefined') return
  if (persistTimer) clearTimeout(persistTimer)
  persistTimer = setTimeout(() => {
    try {
      if (leftJson.value.length + rightJson.value.length > 2_000_000) return
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        left: leftJson.value,
        right: rightJson.value,
        mode: mode.value,
        indent: indentSize.value,
        sortKeys: sortKeys.value
      }))
    } catch {
      // Storage quota exceeded — non-fatal, drafts are best-effort
    }
  }, 500)
})

watch(isFullscreen, (full) => {
  if (typeof document !== 'undefined') {
    document.body.style.overflow = full ? 'hidden' : ''
  }
})

onMounted(() => {
  isMac.value = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)
  handleResize()

  const syncTheme = () => {
    editorTheme.value = document.documentElement.classList.contains('dark') ? 'dark' : 'light'
  }
  syncTheme()
  themeObserver = new MutationObserver(syncTheme)
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })

  // URL query handling (supports gseen's ?json=... plus ?json2=... & mode=diff)
  const q = route.query
  const qLeft = typeof q.json === 'string' ? q.json : null
  const qRight = typeof (q.json2 ?? q.right) === 'string' ? String(q.json2 ?? q.right) : null
  const qMode = typeof q.mode === 'string' ? q.mode : ''

  if (qLeft !== null || qRight !== null) {
    if (qLeft !== null) leftJson.value = qLeft
    else leftJson.value = ''
    if (qRight !== null) rightJson.value = qRight
    else rightJson.value = ''

    if (qMode === 'diff' && qLeft !== null && qRight !== null) {
      startDiff()
    } else if (qRight !== null || qMode === 'split') {
      mode.value = 'split'
      lintSide('left')
      if (qRight !== null) lintSide('right')
    } else {
      mode.value = 'single'
      if (qLeft !== null) lintSide('left')
    }
  } else {
    // Restore local draft when present, otherwise show sample in Split View
    let restored = false
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (raw) {
        const saved = JSON.parse(raw)
        if (saved && typeof saved.left === 'string' && typeof saved.right === 'string') {
          leftJson.value = saved.left
          rightJson.value = saved.right
          if (saved.mode === 'single' || saved.mode === 'split' || saved.mode === 'diff') mode.value = saved.mode
          if (saved.indent === 2 || saved.indent === 4) indentSize.value = saved.indent
          sortKeys.value = Boolean(saved.sortKeys)
          restored = true
        }
      }
    } catch {
      // Ignore malformed drafts
    }

    if (!restored) {
      lintStates.left = 'success'
      lintStates.right = 'success'
    } else if (mode.value === 'diff') {
      startDiff({ raw: true })
    }
  }

  window.addEventListener('keydown', onGlobalKeydown)
  window.addEventListener('resize', handleResize)

  nextTick(() => {
    updateDiffViewport()
    if (diffScrollEl.value && typeof ResizeObserver !== 'undefined') {
      viewportObserver = new ResizeObserver(updateDiffViewport)
      viewportObserver.observe(diffScrollEl.value)
    }
  })
})

onBeforeUnmount(() => {
  themeObserver?.disconnect()
  viewportObserver?.disconnect()
  window.removeEventListener('keydown', onGlobalKeydown)
  window.removeEventListener('resize', handleResize)
  if (persistTimer) clearTimeout(persistTimer)
  if (toastTimer) clearTimeout(toastTimer)
  if (copiedTimer) clearTimeout(copiedTimer)
  if (typeof document !== 'undefined') document.body.style.overflow = ''
})

useToolSeo({
  title: () => t('jsonCompare.seoTitle'),
  description: () => t('jsonCompare.seoDescription'),
  faqItems: () => getToolFaq('/json-compare')
})
</script>

<style scoped>
.workbench-frame {
  height: calc(100vh - 205px);
  min-height: 540px;
}

.workbench-frame.is-fullscreen {
  height: 100vh;
  min-height: 100vh;
}

@media (max-width: 767px) {
  .workbench-frame {
    height: auto;
    min-height: 640px;
  }
  .workbench-frame.is-fullscreen {
    height: 100vh;
    min-height: 100vh;
    overflow-y: auto;
  }
}

.mode-tab {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  border-radius: 0.45rem;
  padding: 0.32rem 0.65rem;
  font-size: 12px;
  font-weight: 600;
  color: rgb(71 85 105);
  transition: all 0.15s ease;
  white-space: nowrap;
}
.dark .mode-tab {
  color: rgb(148 163 184);
}
.mode-tab:hover {
  background: rgb(241 245 249);
  color: rgb(15 23 42);
}
.dark .mode-tab:hover {
  background: rgb(30 41 59);
  color: rgb(241 245 249);
}
.mode-tab-active,
.mode-tab-active:hover {
  background: rgb(4 120 87);
  color: #fff;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.12);
}

.tool-chip {
  display: inline-flex;
  height: 2rem;
  align-items: center;
  gap: 0.35rem;
  border-radius: 0.5rem;
  border: 1px solid rgb(226 232 240);
  background: #fff;
  padding: 0 0.55rem;
  font-size: 12px;
  font-weight: 500;
  color: rgb(51 65 85);
  transition: all 0.15s ease;
}
.dark .tool-chip {
  border-color: rgb(51 65 85);
  background: rgb(17 23 21);
  color: rgb(203 213 225);
}
.tool-chip:hover {
  border-color: rgb(16 185 129);
  color: rgb(4 120 87);
}
.dark .tool-chip:hover {
  color: rgb(110 231 183);
}
.tool-chip-active {
  border-color: rgb(16 185 129);
  background: rgb(236 253 245);
  color: rgb(4 120 87);
}
.dark .tool-chip-active {
  border-color: rgb(5 150 105);
  background: rgb(6 78 59 / 0.45);
  color: rgb(110 231 183);
}

.pane-bar {
  display: flex;
  height: 2.4rem;
  flex-shrink: 0;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  border-bottom: 1px solid rgb(226 232 240);
  background: #f4f7f5;
  padding: 0 0.65rem 0 0.8rem;
}
.dark .pane-bar {
  border-color: rgb(51 65 85 / 0.7);
  background: #17201d;
}
.pane-title {
  font-size: 12px;
  font-weight: 600;
  color: rgb(30 41 59);
  white-space: nowrap;
}
.dark .pane-title {
  color: rgb(226 232 240);
}
.status-pill {
  border-radius: 9999px;
  padding: 1px 8px;
  font-size: 10.5px;
  font-weight: 600;
  white-space: nowrap;
}
.pane-link-btn {
  display: inline-flex;
  align-items: center;
  border-radius: 6px;
  padding: 3px 6px;
  font-size: 11px;
  font-weight: 500;
  color: rgb(71 85 105);
  white-space: nowrap;
  transition: all 0.12s ease;
}
.dark .pane-link-btn {
  color: rgb(148 163 184);
}
.pane-link-btn:hover {
  background: rgb(226 232 240);
  color: rgb(4 120 87);
}
.dark .pane-link-btn:hover {
  background: rgb(51 65 85);
  color: rgb(110 231 183);
}

/* Floating action buttons modeled after gseen's 40x40 actions_sprite buttons */
.action-rail {
  position: absolute;
  top: 12px;
  right: 18px;
  z-index: 12;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.rail-btn {
  display: flex;
  height: 40px;
  width: 40px;
  align-items: center;
  justify-content: center;
  border-radius: 9px;
  border: 1px solid rgba(203, 213, 225, 0.85);
  background: rgba(255, 255, 255, 0.93);
  color: #334155;
  box-shadow: 0 2px 8px rgba(15, 23, 42, 0.14);
  backdrop-filter: blur(4px);
  transition: transform 0.15s ease, box-shadow 0.15s ease, background-color 0.15s ease, color 0.15s ease, border-color 0.15s ease;
  cursor: pointer;
}
.rail-btn:hover {
  transform: translateY(-1px);
  background: #ffffff;
  color: #047857;
  border-color: #10b981;
  box-shadow: 0 6px 16px rgba(15, 23, 42, 0.2);
}
.rail-btn-main {
  color: #0f766e;
}
.rail-btn-success {
  background: #dcfce7 !important;
  border-color: #22c55e !important;
  color: #15803d !important;
}
.rail-btn-error {
  background: #dc2626 !important;
  border-color: #b91c1c !important;
  color: #ffffff !important;
}
.rail-btn-error:hover {
  background: #b91c1c !important;
  color: #ffffff !important;
}
.rail-btn-diff {
  background: #047857;
  border-color: #065f46;
  color: #ffffff;
}
.rail-btn-diff:hover {
  background: #065f46;
  border-color: #064e3b;
  color: #ffffff;
}

/* Error bubble: faithful to gseen's black .error-view with arrow & red X badge */
.error-bubble {
  position: absolute;
  top: 14px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 20;
  width: min(480px, calc(100% - 96px));
  border-radius: 8px;
  background: #111111;
  color: #f8fafc;
  padding: 14px 18px 12px;
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.42);
  font-family: Consolas, 'DM Mono', monospace;
}
/* Bottom arrow pointing to code below (gseen :after triangle) */
.error-bubble::after {
  content: '';
  position: absolute;
  bottom: -9px;
  left: 50%;
  margin-left: -9px;
  border-left: 9px solid transparent;
  border-right: 9px solid transparent;
  border-top: 10px solid #111111;
}
.error-close {
  position: absolute;
  top: -11px;
  right: -11px;
  display: flex;
  height: 26px;
  width: 26px;
  align-items: center;
  justify-content: center;
  border-radius: 9999px;
  background: #d92d20;
  color: #ffffff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.35);
  cursor: pointer;
  transition: background-color 0.15s ease, transform 0.15s ease;
}
.error-close:hover {
  background: #b42318;
  transform: scale(1.08);
}
.error-badge {
  display: inline-block;
  border-radius: 4px;
  background: rgba(239, 68, 68, 0.2);
  padding: 2px 8px;
  font-family: ui-sans-serif, system-ui, sans-serif;
  font-size: 11px;
  font-weight: 600;
  color: #fca5a5;
}
.error-message {
  margin-top: 8px;
  white-space: pre-wrap;
  word-break: break-word;
  font-size: 12.5px;
  line-height: 1.55;
  color: #ffffff;
}
.error-snippet {
  margin-top: 8px;
  max-height: 72px;
  overflow: auto;
  border-radius: 5px;
  background: rgba(255, 255, 255, 0.08);
  padding: 6px 9px;
  font-size: 11.5px;
  line-height: 1.5;
  color: #fbbf24;
  white-space: pre-wrap;
  word-break: break-all;
}
.error-action-btn {
  border-radius: 6px;
  background: #dc2626;
  padding: 5px 10px;
  font-family: ui-sans-serif, system-ui, sans-serif;
  font-size: 11px;
  font-weight: 600;
  color: #ffffff;
  cursor: pointer;
}
.error-action-btn:hover {
  background: #ef4444;
}
.error-secondary-btn {
  border-radius: 6px;
  background: rgba(255, 255, 255, 0.14);
  padding: 5px 10px;
  font-family: ui-sans-serif, system-ui, sans-serif;
  font-size: 11px;
  font-weight: 600;
  color: #e2e8f0;
  cursor: pointer;
}
.error-secondary-btn:hover {
  background: rgba(255, 255, 255, 0.24);
}

.bubble-enter-active,
.bubble-leave-active {
  transition: opacity 0.18s ease, transform 0.18s ease;
}
.bubble-enter-from,
.bubble-leave-to {
  opacity: 0;
  transform: translate(-50%, -6px);
}

/* Exact gseen inline diff palette: ins #ABDF8E / #154D27, del #DBA1A1 / #8A0600, no underline/strikethrough */
.diff-del {
  background-color: #dba1a1;
  color: #8a0600;
  text-decoration: none;
  border-radius: 2px;
  padding: 0 1px;
}
.diff-ins {
  background-color: #abdf8e;
  color: #154d27;
  text-decoration: none;
  border-radius: 2px;
  padding: 0 1px;
}

.diff-scroll {
  scrollbar-width: thin;
  scrollbar-color: rgba(100, 116, 139, 0.4) transparent;
}

/* CodeMirror fills host container cleanly */
:deep(.cm-editor.cm-focused) {
  outline: none;
}
:deep(.cm-placeholder) {
  color: #6b7f77 !important;
  font-style: italic;
}

.toast-enter-active,
.toast-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}
.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translate(-50%, 8px);
}
</style>
