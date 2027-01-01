<template>
  <div ref="editorHost" class="codemirror-host" :class="{ 'is-readonly': readonly, 'is-auto-height': autoHeight }" />
</template>

<script setup lang="ts">
import { basicSetup } from 'codemirror'
import { EditorState, Compartment, RangeSetBuilder } from '@codemirror/state'
import { EditorView, keymap, lineNumbers, highlightActiveLine, highlightActiveLineGutter, drawSelection, rectangularSelection, crosshairCursor, Decoration, placeholder as cmPlaceholder } from '@codemirror/view'
import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands'
import { indentOnInput, bracketMatching, syntaxHighlighting, defaultHighlightStyle, LanguageSupport } from '@codemirror/language'
import { search, searchKeymap, highlightSelectionMatches } from '@codemirror/search'
import { autocompletion, completionKeymap } from '@codemirror/autocomplete'
import { javascript } from '@codemirror/lang-javascript'
import { json } from '@codemirror/lang-json'
import { markdown } from '@codemirror/lang-markdown'
import { sql } from '@codemirror/lang-sql'
import { yaml } from '@codemirror/lang-yaml'
import { oneDark } from '@codemirror/theme-one-dark'

interface DiffRange {
  startLine: number
  endLine: number
  type: 'added' | 'removed' | 'modified'
}

const props = withDefaults(defineProps<{ modelValue: string; language?: string; readonly?: boolean; theme?: 'dark' | 'light'; diffRanges?: DiffRange[]; lineWrapping?: boolean; formatJsonOnPaste?: boolean; errorLine?: number | null; placeholder?: string; autoHeight?: boolean }>(), {
  language: 'text',
  readonly: false,
  theme: 'dark',
  diffRanges: () => [],
  lineWrapping: false,
  formatJsonOnPaste: false,
  errorLine: null,
  placeholder: '',
  autoHeight: false
})
const emit = defineEmits<{ 'update:modelValue': [value: string] }>()
const editorHost = ref<HTMLElement | null>(null)
let view: EditorView | null = null
const languageCompartment = new Compartment()
const readonlyCompartment = new Compartment()
const themeCompartment = new Compartment()
const diffCompartment = new Compartment()
const errorCompartment = new Compartment()
const placeholderCompartment = new Compartment()
const wrapCompartment = new Compartment()
const heightCompartment = new Compartment()

const editorTheme = EditorView.theme({
  '&': { height: '100%', backgroundColor: '#202a27', color: '#e4f0d5' },
  '.cm-scroller': { overflow: 'auto', fontFamily: 'DM Mono, monospace', fontSize: '13px', lineHeight: '1.7' },
  '.cm-content': { padding: '24px 0', minHeight: '100%' },
  '.cm-line': { padding: '0' },
  '.cm-gutters': { backgroundColor: '#202a27', color: '#68766f', border: 'none', paddingLeft: '4px', minWidth: '36px' },
  '.cm-gutterElement': { padding: '0 6px' },
  '.cm-activeLineGutter': { backgroundColor: '#2c3934', color: '#d6f25f' },
  '.cm-activeLine': { backgroundColor: '#25312d' },
  '.cm-selectionBackground, ::selection': { backgroundColor: '#536b4b !important' },
  '.cm-cursor': { borderLeftColor: '#d6f25f' }
}, { dark: true })

const lightEditorTheme = EditorView.theme({
  '&': { height: '100%', backgroundColor: '#ffffff', color: '#17211f' },
  '.cm-scroller': { overflow: 'auto', fontFamily: 'DM Mono, monospace', fontSize: '13px', lineHeight: '1.7' },
  '.cm-content': { padding: '24px 0', minHeight: '100%' },
  '.cm-line': { padding: '0' },
  '.cm-gutters': { backgroundColor: '#f1f5f2', color: '#71807b', border: 'none', paddingLeft: '4px', minWidth: '36px' },
  '.cm-gutterElement': { padding: '0 6px' },
  '.cm-activeLineGutter': { backgroundColor: '#dfe8d3', color: '#17211f' },
  '.cm-activeLine': { backgroundColor: '#f3f7f1' },
  '.cm-selectionBackground, ::selection': { backgroundColor: '#c8dcaa !important' },
  '.cm-cursor': { borderLeftColor: '#17211f' }
})

const diffTheme = EditorView.baseTheme({
  '.cm-diff-line-added': { backgroundColor: 'rgba(34, 197, 94, 0.14)', boxShadow: 'inset 3px 0 0 rgba(34, 197, 94, 0.75)' },
  '.cm-diff-line-removed': { backgroundColor: 'rgba(239, 68, 68, 0.13)', boxShadow: 'inset 3px 0 0 rgba(239, 68, 68, 0.7)' },
  '.cm-diff-line-modified': { backgroundColor: 'rgba(234, 179, 8, 0.13)', boxShadow: 'inset 3px 0 0 rgba(234, 179, 8, 0.75)' },
  '.cm-error-line': { backgroundColor: 'rgba(239, 68, 68, 0.2)', boxShadow: 'inset 3px 0 0 #dc2626' }
})

const autoHeightTheme = EditorView.theme({
  '&.cm-editor': { height: 'auto' },
  '&.cm-editor .cm-scroller': { height: 'auto', overflowX: 'auto', overflowY: 'hidden' },
  '&.cm-editor .cm-content': { minHeight: '0' }
})

function getLanguageSupport(language: string): LanguageSupport | [] {
  if (language === 'json') return json()
  if (language === 'yaml') return yaml()
  if (language === 'markdown') return markdown()
  if (language === 'sql') return sql()
  if (language === 'javascript' || language === 'typescript') return javascript({ typescript: language === 'typescript' })
  return []
}

function createDiffDecorations() {
  return EditorView.decorations.of((view) => {
    const builder = new RangeSetBuilder<ReturnType<typeof Decoration.line>>()
    const doc = view.state.doc
    const priority: Record<'added' | 'removed' | 'modified', number> = { added: 1, removed: 2, modified: 3 }
    const lineTypes = new Map<number, 'added' | 'removed' | 'modified'>()

    for (const range of props.diffRanges) {
      const startLine = Math.max(1, Math.min(range.startLine + 1, doc.lines))
      const endLine = Math.max(startLine, Math.min(range.endLine + 1, doc.lines))
      for (let lineNo = startLine; lineNo <= endLine; lineNo += 1) {
        const pos = doc.line(lineNo).from
        const prev = lineTypes.get(pos)
        if (!prev || priority[range.type] >= priority[prev]) lineTypes.set(pos, range.type)
      }
    }

    // Decoration.line only accepts zero-length point ranges
    for (const pos of [...lineTypes.keys()].sort((a, b) => a - b)) {
      builder.add(pos, pos, Decoration.line({ class: `cm-diff-line-${lineTypes.get(pos)}` }))
    }

    return builder.finish()
  })
}

function createErrorDecorations() {
  return EditorView.decorations.of((view) => {
    const lineNo = props.errorLine
    if (!lineNo || lineNo < 1 || lineNo > view.state.doc.lines) return Decoration.none
    const line = view.state.doc.line(lineNo)
    return Decoration.set([Decoration.line({ class: 'cm-error-line' }).range(line.from)])
  })
}

function revealLine(lineNumber: number, column = 1, tokenLength = 1) {
  if (!view || lineNumber < 1 || lineNumber > view.state.doc.lines) return
  const line = view.state.doc.line(lineNumber)
  const from = Math.min(line.to, line.from + Math.max(0, column - 1))
  const to = Math.min(line.to, from + Math.max(0, tokenLength))
  view.dispatch({
    selection: { anchor: from, head: to },
    effects: EditorView.scrollIntoView(from, { y: 'center' })
  })
  view.focus()
}

defineExpose({ revealLine })

function editorExtensions() {
  return [
    basicSetup,
    lineNumbers(),
    history(),
    drawSelection(),
    rectangularSelection(),
    crosshairCursor(),
    indentOnInput(),
    bracketMatching(),
    highlightActiveLine(),
    highlightActiveLineGutter(),
    highlightSelectionMatches(),
    wrapCompartment.of(props.lineWrapping ? EditorView.lineWrapping : []),
    ...(props.formatJsonOnPaste ? [EditorView.domEventHandlers({
      paste(event, editorView) {
        if (props.language !== 'json') return false

        const pastedText = event.clipboardData?.getData('text/plain')
        if (pastedText === undefined) return false

        let formattedText
        try {
          formattedText = JSON.stringify(JSON.parse(pastedText), null, 2)
        } catch {
          return false
        }

        const selection = editorView.state.selection.main
        event.preventDefault()
        editorView.dispatch({
          changes: { from: selection.from, to: selection.to, insert: formattedText },
          selection: { anchor: selection.from + formattedText.length }
        })
        return true
      }
    })] : []),
    search({ top: true }),
    autocompletion(),
    syntaxHighlighting(defaultHighlightStyle, { fallback: true }),
    keymap.of([...defaultKeymap, ...historyKeymap, ...searchKeymap, ...completionKeymap, indentWithTab]),
    diffTheme,
    themeCompartment.of(props.theme === 'dark' ? [oneDark, editorTheme] : lightEditorTheme),
    heightCompartment.of(props.autoHeight ? autoHeightTheme : []),
    languageCompartment.of(getLanguageSupport(props.language)),
    diffCompartment.of(createDiffDecorations()),
    errorCompartment.of(createErrorDecorations()),
    placeholderCompartment.of(props.placeholder ? cmPlaceholder(props.placeholder) : []),
    readonlyCompartment.of(EditorState.readOnly.of(props.readonly)),
    EditorView.updateListener.of(update => {
      if (update.docChanged) emit('update:modelValue', update.state.doc.toString())
    })
  ]
}

watch(() => props.language, language => {
  if (view) view.dispatch({ effects: languageCompartment.reconfigure(getLanguageSupport(language)) })
})
watch(() => props.readonly, readonly => {
  if (view) view.dispatch({ effects: readonlyCompartment.reconfigure(EditorState.readOnly.of(readonly)) })
})
watch(() => props.theme, theme => {
  if (view) view.dispatch({ effects: themeCompartment.reconfigure(theme === 'dark' ? [oneDark, editorTheme] : lightEditorTheme) })
})
watch(() => props.diffRanges, () => {
  if (view) view.dispatch({ effects: diffCompartment.reconfigure(createDiffDecorations()) })
}, { deep: true })
watch(() => props.errorLine, () => {
  if (view) view.dispatch({ effects: errorCompartment.reconfigure(createErrorDecorations()) })
})
watch(() => props.placeholder, (text) => {
  if (view) view.dispatch({ effects: placeholderCompartment.reconfigure(text ? cmPlaceholder(text) : []) })
})
watch(() => props.lineWrapping, (enabled) => {
  if (view) view.dispatch({ effects: wrapCompartment.reconfigure(enabled ? EditorView.lineWrapping : []) })
})
watch(() => props.autoHeight, (enabled) => {
  if (view) view.dispatch({ effects: heightCompartment.reconfigure(enabled ? autoHeightTheme : []) })
})
watch(() => props.modelValue, value => {
  if (!view || value === view.state.doc.toString()) return
  view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: value } })
})

onMounted(() => {
  if (!editorHost.value) return
  view = new EditorView({ state: EditorState.create({ doc: props.modelValue, extensions: editorExtensions() }), parent: editorHost.value })
})
onBeforeUnmount(() => {
  view?.destroy()
  view = null
})
</script>

<style scoped>
.codemirror-host {
  width: 100%;
  height: 100%;
}
.codemirror-host :deep(.cm-editor) {
  height: 100%;
}
.codemirror-host.is-auto-height,
.codemirror-host.is-auto-height :deep(.cm-editor) {
  height: auto;
}
</style>
