// Long-form, tool-specific copy rendered under every tool page.
// The AdSense reviewer (and search engines) need more than a bare widget, so each
// entry explains what the tool does, when to use it and what its limits are.
export interface ToolContent {
  heading: string
  paragraphs: string[]
  bullets?: string[]
  /**
   * Direct question → answer pairs for generative-engine (GEO) queries.
   * Rendered under the long-form copy and reused as FAQPage schema, so the
   * answer AI assistants quote is the same sentence a visitor can read.
   */
  faq?: Array<{ q: string; a: string }>
}

// Only the five exact-size pages that survived the 2026-12 fold live here.
// The other twenty (`/compress-jpg-to-100kb`, `/image-compress-to-500kb`, …)
// are 301s onto `/image-compress?size=…`; see `FOLDED_IMAGE_SIZE_PAGES` in
// `nuxt.config.ts` for the reasoning.
const compressTargets: Array<{ path: string; format: 'JPG' | 'PNG' | 'Images'; size: string; verb?: 'compress' | 'reduce' }> = [
  { path: '/compress-jpg-to-150kb', format: 'JPG', size: '150 KB' },
  { path: '/compress-png-to-1mb', format: 'PNG', size: '1 MB' },
  { path: '/image-compress-to-200kb', format: 'JPG', size: '200 KB' },
  { path: '/compress-image-to-5mb', format: 'Images', size: '5 MB' },
  { path: '/reduce-image-size-to-2mb', format: 'Images', size: '2 MB', verb: 'reduce' },
]

function compressContent(format: 'JPG' | 'PNG' | 'Images', size: string, verb: 'compress' | 'reduce' = 'compress'): ToolContent {
  const losslessNote = format === 'PNG'
    ? 'PNG is lossless, so the compressor reduces colour depth and strips ancillary chunks rather than throwing away pixels. Screenshots and flat graphics usually shrink the most.'
    : format === 'Images'
      ? 'Each file stays in its original format: PNG images are reduced losslessly through colour quantisation, while JPG and WebP photos use stepped quality reduction until they fit the target.'
      : 'JPG uses lossy compression, so the tool lowers quality in small steps until the file fits your target while keeping the image visually acceptable.'
  const useCase = format === 'PNG'
    ? 'This is the right page when a portal, CMS or email template rejects uploads above the stated PNG limit.'
    : format === 'Images'
      ? 'Use this page when a form, portal or attachment enforces a hard size limit on any image format you upload.'
      : 'Use this page when a job application, ID portal, marketplace listing or email attachment enforces a hard size limit.'

  return {
    heading: verb === 'reduce' ? `Reduce image size to ${size}` : `Compress ${format === 'Images' ? 'images' : format + ' images'} to ${size}`,
    paragraphs: [
      `This page opens the OnliTool image compressor with a ${size} target preset for ${format === 'Images' ? 'any image format' : format + ' files'}. ${useCase} Everything runs in your browser, so the picture is never uploaded to a server.`,
      `${losslessNote} After compression the tool shows the original and final size so you can confirm the file really fits the limit before downloading it.`,
    ],
    bullets: [
      `Works best on photos and screenshots that are only slightly above ${size}.`,
      'If quality drops too far, resize the image first and compress afterwards.',
      'The target is advisory: the result stays at or below the limit whenever the source has enough detail to remove.',
    ],
  }
}

const toolContent: Record<string, ToolContent> = {
  '/base64-to-image': {
    heading: 'Decode Base64 text back into an image',
    paragraphs: [
      'Paste a data URI or raw Base64 string and this tool turns it back into a downloadable PNG, JPG, GIF or WebP file. It is useful when an API, database dump or CSS file contains an inline image and you need the original asset again.',
      'Decoding happens locally. Nothing is uploaded, so it is safe for internal screenshots and design assets. Very large strings may be limited by your browser memory.',
    ],
    bullets: [
      'Accepts both `data:image/png;base64,...` and plain Base64 payloads.',
      'Detects common image signatures when the MIME type is missing.',
      'Use the reverse tool, Image to Base64, to embed an image in HTML or CSS.',
    ],
  },
  '/case-converter': {
    heading: 'Convert text between upper, lower, title and sentence case',
    paragraphs: [
      'The case converter rewrites text without touching its meaning. Paste a paragraph, headline, list of tags or variable names and switch between UPPERCASE, lowercase, Title Case, Sentence case and camel/Pascal/snake/kebab styles.',
      'To change uppercase to lowercase, paste the text and press the lowercase button: every capital letter is converted in place and the result is ready to copy in one click. Conversion runs as you type and happens in the browser, so long documents and code snippets never leave your machine.',
      'It is handy for cleaning imported data, normalising CSV columns, fixing shouting headlines and preparing identifiers for code. Processing is instant and happens in the browser.',
    ],
    bullets: [
      'Title Case ignores short articles and prepositions for cleaner headlines.',
      'camelCase, PascalCase, snake_case and kebab-case help when renaming fields.',
      'Line breaks are preserved so lists stay lists.',
    ],
    faq: [
      {
        q: 'How do I convert uppercase to lowercase?',
        a: 'Paste the text into the input box and click lowercase. Every capital letter is converted, including accented characters, and one click copies the result back to the clipboard. There is no upload step and no character limit.',
      },
      {
        q: 'How can I change ALL CAPS text back to normal case in bulk?',
        a: 'Paste the whole block — a column, a document or a list of tags — and choose lowercase or Sentence case. Line breaks and punctuation are preserved, so paragraphs keep their structure, and long inputs are converted instantly because the work happens locally.',
      },
      {
        q: 'Does the case converter handle accented and non-Latin characters?',
        a: 'Yes. Upper and lower mappings follow Unicode, so ä, ñ, ç, Greek and Cyrillic letters switch correctly. Scripts without letter case, such as Chinese, Japanese and Arabic, pass through unchanged instead of being corrupted.',
      },
      {
        q: 'Is the case converter free and private?',
        a: 'Yes. It is free, needs no account and runs entirely in your browser, so the text is never uploaded or stored. That makes it safe for unpublished copy, client data and credentials you need to normalise.',
      },
    ],
  },
  '/json-compare': {
    heading: 'Compare two JSON documents side by side with inline and field-level diffs',
    paragraphs: [
      'Paste two JSON payloads into the split view and click Diff to see exactly what changed. The workbench follows the classic JSONLint Pro layout: Lint Me! validates and pretty-prints each document, Split View opens two editors side by side, and Diff opens a three-column workspace with the original document on the left, a merged inline diff in the middle and the modified document on the right.',
      'Deletions are highlighted in red and insertions in green directly inside the changed line, so changing a single character such as a port number or timeout value is immediately visible without reading whole lines again. Changed lines are also highlighted inside both editable editors, and a field-level summary lists every modified, added or removed JSON path such as $.settings.timeout or $.items[2].price.',
      'All linting, formatting and comparison run locally in your browser. Your JSON payloads are never uploaded or stored on a server, and drafts are saved only in your own browser local storage. Comparing remote API responses works too: paste an http or https URL into an editor and click Lint to fetch the response through a guarded proxy, then compare two endpoints with Split View.',
    ],
    bullets: [
      'Invalid JSON is formatted best-effort and the exact error line and column are highlighted in a dark pop-up bubble so you can fix missing commas, quotes or brackets quickly.',
      'Enable Sort keys before comparing to ignore harmless key-order differences between serializers, or set 2-space vs 4-space indentation.',
      'Filter the merged view to changes only, collapse long unchanged sections, export a standard unified .diff patch, or copy either document with one click.',
    ],
    faq: [
      {
        q: 'How do I compare two JSON files online?',
        a: 'Open Split View, paste or load the original JSON in the left editor and the modified JSON in the right editor, then click Diff. The middle panel highlights removed text in red and added text in green, while both side editors highlight every changed line. Click Cancel diff to return to the two side-by-side editors.',
      },
      {
        q: 'Is my JSON uploaded to a server when I compare it?',
        a: 'No. Parsing, formatting, error detection and diffing all run locally in your browser using JavaScript. The only network request is optional and happens if you explicitly ask to load a JSON document from a remote http(s) URL.',
      },
      {
        q: 'Why do two JSON documents with the same fields show differences?',
        a: 'The inline diff compares the formatted text, so different key order or array element order will appear as line changes. Turn on Sort keys to sort object keys alphabetically before formatting, which removes key-order noise while preserving array order.',
      },
      {
        q: 'What happens if one of the JSON inputs has a syntax error?',
        a: 'Lint formats the invalid JSON as far as possible, highlights the offending line and token, and shows a black error bubble with the line number, column number and surrounding text. You can jump straight to the error, fix it, or choose Compare raw text anyway to diff the text without validating.',
      },
      {
        q: 'Can I download the differences as a patch file?',
        a: 'Yes. In Diff mode you can copy or download a standard unified diff (.diff) file with three lines of context, ready for tools such as git apply, patch or code review comments.',
      },
    ],
  },
  '/date-calculator': {
    heading: 'Count the days between two dates, or move a date forward and back',
    paragraphs: [
      'This is a date difference calculator and a date arithmetic tool in one page. The first tab answers "how many days between these two dates" and also gives the number of full weeks, full months and business days. The second tab takes any date and adds or subtracts days, weeks, months or years, then reports the weekday, the ISO week number and the day of the year.',
      'Everything is computed from the year, month and day you type, treated as calendar days rather than 24-hour intervals. That is why a daylight-saving change between the two dates never adds or drops a day, which is the usual bug in hand-written date maths.',
      'Business days count Monday to Friday only. Public holidays are not subtracted, because they differ by country and often by region; if a deadline lands on a holiday, adjust it yourself. When you add a month to the 31st and the target month is shorter, the result is clamped to the last day of that month — the same rule payroll and contract systems use.',
    ],
    bullets: [
      'Tick "include the start date" for hotel nights, leave days or project days.',
      'Add or subtract days, weeks, months and years from any base date.',
      'Each result also shows the weekday, ISO week number and day of the year.',
    ],
    faq: [
      {
        q: 'How many days are there between two dates?',
        a: 'Enter both dates and read the total days figure. The tool subtracts the earlier date from the later one, so 1 March to 31 March is 30 days. If you need both ends counted — a trip that starts and ends on the days you travel — tick the include-the-start-date box and it becomes 31.',
      },
      {
        q: 'How do I calculate a date 90 days from today?',
        a: 'Open the second tab, leave the base date at today, choose Add, type 90 and keep the unit on days. The result shows the calendar date, its weekday, the ISO week number and how far into the year it falls, which is what you need for return windows, notice periods and warranty deadlines.',
      },
      {
        q: 'Does it exclude weekends and holidays?',
        a: 'Weekends yes, holidays no. The business-day figure counts Monday to Friday, so a two-week notice period starting on a Monday shows 10 business days. Public holidays are not removed because they depend on the country and region, so subtract them yourself when a deadline is holiday-sensitive.',
      },
    ],
  },
  '/date-format': {
    heading: 'Format, convert and inspect dates and timestamps',
    paragraphs: [
      'This date tool converts between Unix timestamps, ISO 8601 strings and human-readable local dates, and formats output with custom patterns such as YYYY-MM-DD or DD/MM/YYYY HH:mm. It also shows the current timestamp so you can copy one immediately.',
      'Developers use it to debug timezone offsets, check what a stored epoch value really means, and generate consistent dates for logs, filenames and API payloads.',
    ],
    bullets: [
      'Supports seconds and milliseconds since the Unix epoch.',
      'Shows UTC and your local timezone side by side.',
      'Copy-ready output for SQL, JSON and JavaScript.',
    ],
  },
  '/exif-editor': {
    heading: 'Inspect and edit EXIF metadata',
    paragraphs: [
      'The EXIF editor reads the metadata stored inside JPG and TIFF photos — camera model, lens, exposure, capture date, orientation and GPS coordinates — and lets you change the fields you want to keep or overwrite. Editing happens locally in your browser.',
      'Photographers use it to correct a wrong capture date, add a copyright notice or remove location data before publishing. Always keep an untouched copy of the original file.',
    ],
    bullets: [
      'Review GPS, serial number and owner fields before sharing a photo.',
      'Edited files are re-encoded, so keep the original for archival use.',
      'Pair with Remove EXIF when you want to strip metadata entirely.',
    ],
  },
  '/exif-guide': {
    heading: 'What EXIF data is and why it matters',
    paragraphs: [
      'EXIF is the block of information cameras and phones write into a photo: shutter speed, aperture, ISO, lens, capture time, software and often the exact GPS position. It is useful for learning from your own shots, but it can expose more than you expect when a file is published.',
      'This guide explains the common fields, where they are stored, which ones survive editing and how to remove or keep them. It is the companion reference for the EXIF Editor and Remove EXIF tools.',
    ],
    bullets: [
      'GPS coordinates can reveal a home or workplace address.',
      'Screenshots usually have little EXIF, camera photos have a lot.',
      'Some platforms strip metadata automatically, many do not.',
    ],
  },
  '/font-compress': {
    heading: 'Shrink web fonts without breaking glyphs',
    paragraphs: [
      'The font compressor subsets TTF, OTF and WOFF files so only the characters you actually use are shipped. A full CJK font can weigh several megabytes; a subset containing a few hundred glyphs often lands in the low tens of kilobytes.',
      'Compressing fonts for the web means dropping every glyph the page never renders and then serving the result as WOFF2. In practice a 300 KB TTF usually lands under 60 KB — a 90%+ reduction — while the characters on the page look exactly the same, because subsetting rewrites the glyph table instead of the outlines.',
      'Paste your text or choose a language preset, then download a smaller WOFF or WOFF2 file. The tool reports the glyph count and size saving so you can verify the result before adding it to a site.',
    ],
    bullets: [
      'Include Latin letters, digits and punctuation if the page mixes languages.',
      'Keep the original font file for future edits — subsets cannot regain glyphs.',
      'WOFF2 is the best default for modern browsers.',
      'Subsetting is lossless: outlines are untouched, only unused glyphs are removed.',
      'WOFF2 is typically 30–50% smaller than WOFF for the same character set.',
    ],
    faq: [
      {
        q: 'How do I compress fonts for the web?',
        a: 'Upload the TTF, OTF or WOFF file, paste the exact text your site renders (or pick a language preset), then export WOFF2. The tool removes every unreferenced glyph and compresses the rest with Brotli, which usually takes a 300 KB font below 60 KB.',
      },
      {
        q: 'How can I reduce a font file size without losing quality?',
        a: 'Use subsetting, not re-compression: it removes unused glyphs and leaves the outlines of the characters you keep untouched, so nothing is re-drawn. Export the subset as WOFF2 and the browser renders exactly the same shapes from a much smaller download.',
      },
      {
        q: 'Is WOFF2 smaller than TTF or WOFF?',
        a: 'Yes. WOFF2 applies Brotli compression plus a glyph transform, so the same character set is typically 30–50% smaller than WOFF and about half the size of the original TTF. Subsetting first usually saves far more than the format switch alone.',
      },
      {
        q: 'Will compressing a font break accented characters or CJK text?',
        a: 'Only if those characters are left out of the subset. Add every character the page can display — punctuation, currency signs, accented letters or a full CJK preset — and check the reported coverage. The tool lists missing code points before you download.',
      },
    ],
  },
  '/ttf-to-woff2': {
    heading: 'Convert TTF, OTF and WOFF fonts to WOFF2',
    paragraphs: [
      'WOFF2 is the format every modern browser downloads first: it wraps the same glyph data in Brotli compression and typically lands 30–50% smaller than an equivalent WOFF file. This converter rebuilds TrueType, OpenType and WOFF fonts as WOFF2, or unpacks WOFF2 back into a standard TTF for desktop use.',
      'Conversion runs entirely in your browser through WebAssembly. The font is never uploaded, which matters for licensed and in-house typefaces. The tool reports the original and converted size so you can see the exact saving.',
    ],
    bullets: [
      'Serve WOFF2 with a WOFF fallback only if you support pre-2016 browsers.',
      'Convert first, then subset — subsetting a WOFF2 file directly is also supported.',
      'Keep the original TTF: it is the editable master for future revisions.',
    ],
    faq: [
      {
        q: 'What is the difference between TTF and WOFF2?',
        a: 'TTF is a desktop font format with uncompressed tables. WOFF2 wraps the same glyph outlines in Brotli compression and a packing transform, so browsers download an identical typeface in roughly half the bytes. Every browser since 2016 requests WOFF2 first.',
      },
      {
        q: 'Does converting TTF to WOFF2 lose quality?',
        a: 'No. The conversion is lossless: outlines, metrics and hinting are preserved and only the byte encoding changes, so the text renders identically. The only visible difference is a smaller download and faster first paint.',
      },
      {
        q: 'Should I convert TTF to WOFF2 or subset the font first?',
        a: 'They stack, and the order barely matters. Converting gives the format saving; subsetting removes unused glyphs. The font compressor does both in one pass — subset to the page text and export WOFF2 directly — which is the fastest route to the smallest file.',
      },
      {
        q: 'How much smaller is a WOFF2 file than the original TTF?',
        a: 'Expect roughly 30–50% from WOFF2 alone, depending on the font. A Latin TTF of 180 KB typically converts to 90–110 KB, and subsetting it to a page’s characters first can push the result under 30 KB.',
      },
    ],
  },
  '/font-subsetter': {
    heading: 'Create font subsets with only the glyphs you need',
    paragraphs: [
      'Subsetting removes every glyph your project does not reference. A full Chinese, Japanese or Korean font commonly weighs 3–10 MB, while the subset an actual page needs is often under 100 KB — the single largest optimisation available to web typography.',
      'Paste the text your site renders, pick a language preset, or enter explicit Unicode ranges, then download the trimmed font as TTF, WOFF or WOFF2. The tool shows how many glyphs remain out of the original set before you download.',
    ],
    bullets: [
      'Include every text node the font will style, including numbers and punctuation.',
      'Test the subset on real pages — missing glyphs fall back to system fonts.',
      'Re-run the subset whenever copy changes; add new characters, not the whole alphabet.',
    ],
    faq: [
      {
        q: 'What does a font subsetter do?',
        a: 'It rebuilds the font file with only the characters you list. A 5 MB CJK font that ships a few hundred glyphs usually drops under 100 KB, because the outlines you keep are copied unchanged and everything else is discarded.',
      },
      {
        q: 'Which characters should I include in a subset?',
        a: 'Every character the page can render: headings, body copy, numbers, currency signs, punctuation and any accented letters. Choose a language preset (Latin, Cyrillic, Arabic, CJK) instead of guessing, then check the reported coverage before downloading.',
      },
      {
        q: 'Does subsetting change how the font looks?',
        a: 'No. Subsetting rewrites the glyph table, not the outlines, so the characters you keep render exactly as before. Only characters left out of the subset fall back to the system font.',
      },
    ],
  },
  '/woff2-to-ttf': {
    heading: 'Unpack a WOFF2 webfont back into TTF',
    paragraphs: [
      'WOFF2 is a delivery format: it exists so browsers can download a typeface faster. If you pulled a .woff2 off a site and need to install it, open it in Figma or Word, or keep editing it in a font editor, you need the TrueType file underneath — this page rebuilds it.',
      'The conversion runs locally through the same WebAssembly pipeline as the TTF to WOFF2 converter. The tool reports the original and rebuilt size, so you can see how much of the saved bytes were compression alone.',
      'Two limits are worth knowing. A variable font is rebuilt at its default instance, so its weight and width axes flatten; and OpenType substitution tables are not carried over, so a font that depends on ligature features may render differently in a desktop app. Keep the original file if either matters.',
    ],
    bullets: [
      'Keep the .woff2 if you also serve the site — it is still the format browsers should download.',
      'The rebuilt TTF is larger than the WOFF2: that is compression being removed, not damage.',
      'Open the result in the app you need it for before you rely on it.',
    ],
    faq: [
      {
        q: 'How do I convert a WOFF2 file to TTF?',
        a: 'Upload the .woff2 file, keep TTF as the output format and click Convert. The font is decompressed in your browser and rebuilt as a standard TrueType file you can install or open in a font editor.',
      },
      {
        q: 'Is converting WOFF2 to TTF lossless?',
        a: 'Outlines, metrics and hinting come back unchanged, because WOFF2 is Brotli-compressed TrueType rather than a different drawing. OpenType layout features and variable axes are the exception — keep the original file if the font depends on them.',
      },
      {
        q: 'Why is the TTF bigger than the WOFF2?',
        a: 'WOFF2 stores the same glyph data compressed, typically 30–50% smaller than WOFF. Removing that compression makes the file larger again while the shapes stay identical.',
      },
    ],
  },
  '/compress-woff2': {
    heading: 'Compress WOFF2 files by removing unused glyphs',
    paragraphs: [
      'A WOFF2 file is already Brotli-compressed, so the only way to make it meaningfully smaller is to remove glyphs it does not need. This page opens the OnliTool font compressor with a WOFF2 output preset: paste your page text, keep just those characters, and export a leaner WOFF2.',
      'Everything happens locally in the browser. Licensed fonts never leave your machine, and the tool reports the original size, the subset size and the remaining glyph count before download.',
    ],
    bullets: [
      'Icon fonts shrink the most — a 40-glyph subset can be 95% smaller than the full set.',
      'Do not merge subsets of the same family; rebuild from the original instead.',
      'Keep the original file: a subset cannot restore the glyphs it dropped.',
    ],
  },
  '/compress-woff': {
    heading: 'Compress WOFF files for legacy browser support',
    paragraphs: [
      'WOFF is the fallback format for browsers released before 2016. It compresses with zlib instead of Brotli, so it is larger than an equivalent WOFF2 — but the biggest saving still comes from subsetting. This page opens the OnliTool font compressor with a WOFF output preset.',
      'Paste the text your pages render, choose WOFF as the output, and download a trimmed fallback font that pairs with your WOFF2 file in the same @font-face rule. Processing stays in the browser.',
    ],
    bullets: [
      'Ship WOFF2 first and WOFF second in the src list — modern browsers pick WOFF2.',
      'Subset both formats from the same original font so they cover the same glyphs.',
      'Audit your audience before shipping WOFF at all — it is rarely needed today.',
    ],
  },
  '/font-css-generator': {
    heading: 'Generate @font-face CSS for a web font',
    paragraphs: [
      'Upload a font and this generator produces a ready-to-paste @font-face block with the correct formats, font-weight, font-style and optional unicode-range. It also previews the family name so you can confirm the CSS matches your file.',
      'Use it when moving a custom brand font into a project and you want to avoid hand-writing format hints or guessing weights. The generated CSS works with plain sites and with frameworks such as Tailwind or Nuxt.',
    ],
    bullets: [
      'Use font-display: swap so text stays visible while the font loads.',
      'Provide WOFF2 first, then WOFF as a fallback.',
      'Set unicode-range when you split Latin and CJK subsets.',
    ],
  },
  '/font-inspector': {
    heading: 'Inspect the details of a font file',
    paragraphs: [
      'Font Inspector opens a TTF, OTF or WOFF file and reports its family name, style, weight, glyph count, units per em and supported character ranges. It also renders a sample so you can see how the font actually looks before installing it.',
      'This is useful when a downloaded font has an unexpected name, when you need to confirm that Chinese or Arabic glyphs are present, or when you are choosing between several versions of the same family.',
    ],
    bullets: [
      'Check the internal family name, not just the file name.',
      'Verify that the character set covers your target language.',
      'Compare weights before pairing fonts in a design system.',
    ],
  },
  '/font-size-analyzer': {
    heading: 'Measure how large a font will be on the web',
    paragraphs: [
      'Font Size Analyzer estimates the transfer size of a font in TTF, OTF, WOFF and WOFF2 form and shows how much each format saves. It helps you decide whether a font is realistic for a landing page or needs subsetting first.',
      'Large fonts are one of the most common causes of slow first render. Running a font through this analyzer before shipping it makes the trade-off between typography and performance visible.',
    ],
    bullets: [
      'WOFF2 is usually 25–35% smaller than WOFF.',
      'Compare against a subsetted file for a realistic number.',
      'Remember that every additional weight is another download.',
    ],
  },
  '/font-unicode-checker': {
    heading: 'Check which characters a font supports',
    paragraphs: [
      'The Unicode checker verifies whether a font contains the glyphs needed for a piece of text or a language preset. Paste your copy and the tool lists missing characters instead of letting them fall back to a different font mid-sentence.',
      'To check whether a font supports a specific symbol — a section sign (§), dagger (†), arrow or currency mark — paste those characters and each one is reported as supported or missing with its Unicode code point. For a language, load a preset: the checker tests the whole range, so you can confirm whether a typeface really covers Japanese kana and kanji, Cyrillic or Arabic before shipping it.',
      'It is especially useful for multilingual sites, where a Latin font may silently lack accented letters, currency signs or CJK characters. The check runs locally on the file you select.',
    ],
    bullets: [
      'Test real copy, including punctuation and symbols.',
      'Missing glyphs often show up as boxes or fallback fonts.',
      'Use the result to decide which characters to include in a subset.',
    ],
    faq: [
      {
        q: 'How can I check whether a font supports a specific symbol?',
        a: 'Paste the symbols, for example §, †, € or →, into the checker and load the font. Each character is marked supported or missing alongside its code point, so you know immediately whether the glyph exists or would fall back to another font.',
      },
      {
        q: 'How do I check whether a typeface supports Japanese characters?',
        a: 'Select the Japanese preset, which tests hiragana, katakana and the common kanji range, then load the font. Coverage is reported as a percentage with a list of missing characters; a Latin-only font typically scores near zero for kana.',
      },
      {
        q: 'Why do missing glyphs show up as boxes in my browser?',
        a: 'When a font has no glyph for a code point the browser substitutes another font or draws a .notdef box. The text is still correct, the rendering is not. Detecting this before shipping prevents broken symbols in headings, prices or footnotes.',
      },
      {
        q: 'What is the difference between a missing glyph and a missing Unicode range?',
        a: 'A missing glyph means the code point has no outline in the font. A missing range means the font never declared coverage for that script. Both fail the same way on screen, but the fix differs: add the characters to your subset, or choose a font that covers the script.',
      },
    ],
  },
  '/font-validator': {
    heading: 'Validate a font file before you ship it',
    paragraphs: [
      'The validator parses a font and reports structural problems: broken tables, missing required names, invalid checksums and unsupported formats. Catching these issues locally avoids a font that fails silently in some browsers.',
      'It is a quick pre-flight check for fonts downloaded from marketplaces, converted from another format, or produced by a subsetting step.',
    ],
    bullets: [
      'A file can look fine in one browser and fail in another.',
      'Re-export broken fonts from the original source when possible.',
      'Combine validation with a glyph coverage check.',
    ],
  },
  '/gps-remover': {
    heading: 'Remove GPS coordinates from photos',
    paragraphs: [
      'This tool strips latitude, longitude, altitude and direction from image metadata while leaving the picture itself untouched. It is the fastest way to share a photo without revealing where it was taken.',
      'Many phones embed precise GPS data by default. Removing it is a sensible habit before posting images of your home, workplace or children. Processing is local, and the cleaned file is downloaded directly.',
    ],
    bullets: [
      'Check both GPS and camera serial fields before publishing.',
      'Keep the original if you need the location for your own archive.',
      'Some messaging apps re-add location data if you resend the original.',
    ],
  },
  '/hash-text': {
    heading: 'Generate MD5, SHA-1, SHA-256 and SHA-512 hashes from text or files',
    paragraphs: [
      'Hash Text computes cryptographic digests of any text or file directly in your browser. Paste a password, a token or a sentence, or drop in a downloaded file, then compare the MD5, SHA-1, SHA-256 and SHA-512 results.',
      'Hashes are useful for verifying data integrity, generating deterministic identifiers and checking that two strings are identical without storing the original. They are not encryption and cannot be reversed.',
    ],
    bullets: [
      'Use SHA-256 or SHA-512 for security-related work; MD5 is legacy.',
      'The same input always produces the same digest.',
      'Hash a downloaded installer to verify it against the publisher’s checksum.',
      'Never treat a plain hash as password storage without salting and stretching.',
    ],
  },
  '/heic-to-jpg': {
    heading: 'Convert iPhone HEIC photos to JPG',
    paragraphs: [
      'HEIC is the default photo format on modern iPhones, but many websites, Windows apps and older editors cannot open it. This converter turns one or several HEIC files into standard JPG images that work everywhere.',
      'The conversion runs in your browser, so personal photos are not uploaded. Batch mode lets you convert a whole album and download the results as a ZIP archive.',
    ],
    bullets: [
      'Keep the HEIC originals if you may edit them later.',
      'JPG conversion is lossy; choose a high quality setting for print.',
      'Conversion preserves orientation but not every metadata field.',
    ],
  },
  '/id-photo': {
    heading: 'Create passport and ID photos online',
    paragraphs: [
      'The ID photo maker crops a portrait to common document sizes such as 1-inch, 2-inch, passport and visa, with guides for head position and background. You can adjust brightness, contrast, saturation and crop before exporting.',
      'It is intended for quick home printing and online applications. Official documents have strict rules about background colour, expression and resolution, so always check the requirements of the authority receiving the photo.',
    ],
    bullets: [
      'Use a plain, evenly lit background and face the camera directly.',
      'Export at the resolution the application asks for.',
      'The tool does not guarantee acceptance by any government agency.',
    ],
    faq: [
      {
        q: 'How do I make an ID photo for free?',
        a: 'Upload a portrait taken against a plain wall, remove the background, pick the size your application requires and adjust the crop so the head fills the frame, then download. No account or payment is needed; the photo is processed in your browser.',
      },
      {
        q: 'What size is a passport photo?',
        a: 'US passports use 2×2 inches (51×51 mm) with the head between 1 and 1⅜ inches tall. Most of Europe and the UK use 35×45 mm, while India commonly asks for 51×51 mm. Choose the preset that matches the authority and confirm its published rules.',
      },
      {
        q: 'Can I use a phone photo for an ID picture?',
        a: 'Usually yes, provided the light is even, the background is plain and the face is straight on. Avoid shadows, filters and heavy compression. The tool can replace the background and crop to size, but it cannot fix motion blur or a turned head.',
      },
      {
        q: 'Is my photo uploaded to a server?',
        a: 'No. Cropping, background removal and colour adjustments run locally in your browser, so the image is never uploaded. That matters for identity documents, which should not be sent to an unknown server.',
      },
    ],
  },
  '/image-aspect-ratio': {
    heading: 'Calculate and change image aspect ratios',
    paragraphs: [
      'Enter the original and target dimensions to see whether cropping or padding is needed, or resize an image to a common ratio such as 16:9, 4:3, 1:1 or 9:16. The tool shows the exact pixel sizes required to avoid distortion.',
      'To change the aspect ratio of an image, pick a preset or type a custom ratio, then choose whether to crop the edges or fit the whole picture. The output dimensions are recalculated from the ratio before export, so nothing is stretched by accident.',
      'Aspect ratio mistakes are a common reason thumbnails look stretched on social platforms. Working out the numbers first saves a second export.',
    ],
    bullets: [
      'Crop when the subject can lose edges; pad when it cannot.',
      'Social platforms often crop again, so leave safe margins.',
      'Keep the largest reasonable source for future reuse.',
    ],
    faq: [
      {
        q: 'How do I change the aspect ratio of an image?',
        a: 'Choose a preset such as 16:9, 4:3, 1:1 or 9:16, or enter a custom ratio, then decide whether to crop the edges or fit the whole picture. The tool recalculates width and height from the ratio so the export keeps its proportions.',
      },
      {
        q: 'What is the difference between aspect ratio and resolution?',
        a: 'Aspect ratio is the width-to-height relationship, such as 16:9; resolution is the absolute pixel count, such as 1920×1080. Two images can share a ratio at different resolutions. Change the ratio to fit a frame, and the resolution to control sharpness and file size.',
      },
      {
        q: 'Does changing the aspect ratio stretch or crop the image?',
        a: 'You choose. Crop trims edges to fill the new frame, fit adds background padding to keep the whole picture, and stretch is available but visibly distorts. Cropping is the usual choice for thumbnails, stories and video covers.',
      },
      {
        q: 'What aspect ratio is 1920×1080?',
        a: '1920×1080 is 16:9, the standard for YouTube, monitors and widescreen video. 1080×1920 is 9:16 for stories and Reels, 1080×1080 is 1:1 for feed posts, and 1080×1350 is 4:5, which fills more of a mobile feed.',
      },
    ],
  },
  '/image-color-picker': {
    heading: 'Pick colours and coordinates from an image',
    paragraphs: [
      'Upload a picture and click any pixel to read its HEX, RGB and HSL values. The picker is useful for matching a brand colour from a screenshot, sampling a palette from a photo or checking that a design uses consistent tones.',
      'The image stays in your browser; no upload occurs. You can copy a value with one click and paste it into CSS, Figma or a design token file.',
    ],
    bullets: [
      'HEX is the most common format for web CSS.',
      'HSL makes it easier to adjust lightness and saturation.',
      'Sample several pixels to average out compression noise.',
    ],
  },
  '/image-compress': {
    heading: 'Compress images to a target size',
    paragraphs: [
      'The image compressor reduces JPG, PNG and WebP files to a size you choose, balancing quality against file weight. Use it to meet upload limits, speed up a page or shrink an email attachment.',
      'You can compress a single image or a batch, preview the result and download everything as a ZIP. All processing happens locally, so private photos never leave your device.',
    ],
    bullets: [
      'Start with a target slightly below the limit for safety.',
      'Resize before compressing when the pixel dimensions are excessive.',
      'PNG screenshots often benefit from conversion to WebP or JPG.',
    ],
  },
  '/image-to-text': {
    heading: 'Copy the text out of a screenshot, scan or photo',
    paragraphs: [
      'This is a local OCR tool: the recognition engine is a WebAssembly build that runs inside the page, so the image is read from your own disk and never uploaded. That matters for screenshots of invoices, medical letters, contracts and anything else you would rather not hand to a stranger’s server.',
      'Drop an image, pick the text language and the page layout, and the tool returns editable text you can copy or download as a .txt file. The default layout mode is sparse text, because it also reads labels inside buttons, cards and table cells — text that automatic page segmentation tends to skip.',
      'Accuracy depends on the source. Clean screenshots at roughly 1000 pixels wide measured 97–99% character accuracy in our tests, for English and for Chinese; angled phone photos of paper are lower and handwriting is the weakest case. Proofread names, invoice numbers and figures before you use the output.',
    ],
    bullets: [
      'Screenshots: pick the sparse layout and the language the UI is written in.',
      'Mixed Chinese and English documents: choose the English + Chinese model.',
      'The first run downloads the engine and one language model, then caches them.',
    ],
    faq: [
      {
        q: 'Does the image get uploaded to a server?',
        a: 'No. The engine and the language models are static files served from this domain, and the recognition runs in the browser tab. No request carries the image itself, which you can confirm in the Network panel of your browser’s developer tools.',
      },
      {
        q: 'How do I get better results from a photo?',
        a: 'Crop to the text, keep the camera parallel to the paper, and make sure the picture is at least 1000 pixels wide across the text block. Switching the layout between sparse and automatic also changes how lines are grouped.',
      },
      {
        q: 'Can it read handwriting?',
        a: 'Only short, very clear notes. The models are trained on printed text, so cursive and loose handwriting produce unreliable output. For printed receipts, labels and screenshots the result is usually good enough to copy.',
      },
    ],
  },

  '/qr-code-generator': {
    heading: 'Generate QR codes locally for links, Wi-Fi, contacts and more',
    paragraphs: [
      'This QR code generator creates static QR codes entirely in your browser. Enter a website URL, plain text, Wi-Fi credentials, a contact card (vCard), email, phone number, SMS or a location, and the code is rendered on your device. Nothing you type is uploaded or tracked, and no account is required.',
      'You can customize the QR code for real-world use: choose size and quiet-zone margin, pick foreground/background colors, and set error correction (L/M/Q/H). Higher error correction makes the code more tolerant of damage and allows a small center logo, but it also makes the pattern denser.',
      'Download the result as a PNG for web and messaging, or as an SVG vector for print and packaging. For reliable scans, keep good contrast, avoid very long content, and test the downloaded code with your phone before printing.'
    ],
    bullets: [
      'Supports URL, text, Wi-Fi, vCard, email, phone, SMS and geo payloads.',
      'Static codes store the data directly (no redirect, no tracking).',
      'Use High (H) error correction when adding a center logo.',
      'SVG stays sharp at any size; PNG is best for quick sharing.'
    ],
    faq: [
      {
        q: 'Is this a static or dynamic QR code?',
        a: 'Static. The content is encoded directly into the QR pattern, so it works offline and never depends on a redirect service. If you need to change the destination later, generate a new code.'
      },
      {
        q: 'Why won\'t my QR code scan?',
        a: 'Common causes are low contrast, a logo that is too large, very long content, or printing too small. Use dark-on-light colors, raise error correction to High, keep the logo small, and test with your phone.'
      }
    ]
  },
  '/qr-code-reader': {
    heading: 'Decode a QR code from an image, screenshot or camera',
    paragraphs: [
      'This QR code reader runs entirely in the browser. Upload a photo, drag in a screenshot, paste from the clipboard or point your camera at a code, and the JavaScript decoder reads it on your device. No image, camera frame or decoded text is uploaded to a server, and no account is required.',
      'A single image can contain several QR codes. The reader scans the full image and, when needed, checks overlapping regions to recover codes that a global threshold might miss. Detected codes are highlighted on the preview and listed separately, so you can copy one value or download all of them as a .txt file.',
      'Beyond plain text and website links, the reader parses structured QR payloads into labelled fields: Wi-Fi SSID and password (masked by default), vCard and MECARD contacts, email, phone, SMS, geo coordinates, calendar events and JSON. Only safe http(s) links get an "Open link" action.',
    ],
    bullets: [
      'Drop, paste (Ctrl+V / ⌘V), choose a file or use the camera.',
      'Blur, glare, angled perspective and a missing white quiet zone are the most common causes of failed scans.',
      'Screenshots of a screen usually decode more reliably than angled phone photos of paper.',
      'Wi-Fi passwords are hidden until you choose to reveal them.',
    ],
    faq: [
      {
        q: 'Is my QR image uploaded anywhere?',
        a: 'No. The image is drawn to a local canvas and decoded with a JavaScript QR reader inside the browser tab. Nothing is sent to a server, camera frames never leave your device, and no signup is needed.',
      },
      {
        q: 'Can it read multiple QR codes in one image?',
        a: 'Yes. The reader scans the whole image first and falls back to overlapping tiles, so several codes in a single screenshot or photo are detected and listed separately.',
      },
      {
        q: 'What QR payload formats are supported?',
        a: 'It recognizes URLs, plain text, Wi-Fi network credentials, vCard/MECARD contact cards, mailto, tel, SMS, geo, calendar events and JSON, showing the key fields separately so you can copy just the value you need.',
      },
      {
        q: 'How can I improve QR recognition?',
        a: 'Use a sharp, straight-on image with all four corners and a light quiet zone visible around the code. Cropping away surrounding page content and retrying often fixes a failed scan.',
      },
    ],
  },
  '/image-converter': {
    heading: 'Convert images between JPG, PNG, WebP and more',
    paragraphs: [
      'This converter changes an image from one format to another without installing software. Choose the output format, adjust quality where relevant and download the converted file or a ZIP for a batch.',
      'It is useful when a platform only accepts JPG, when you want the smaller size of WebP, or when a transparent PNG needs to become a flattened JPG with a chosen background.',
    ],
    bullets: [
      'WebP is usually smaller than JPG at similar quality.',
      'JPG does not support transparency; the background becomes solid.',
      'Convert after cropping and resizing to avoid repeated quality loss.',
    ],
  },
  '/image-cropper': {
    heading: 'Crop images precisely in the browser',
    paragraphs: [
      'Crop a photo to a square, a story format, a banner or any custom rectangle. Drag the selection, lock an aspect ratio and export only the area you need. The crop is applied locally, so the original file is untouched.',
      'Cropping is often better than resizing alone: it removes distracting edges and lets a subject fill the frame at the dimensions a platform expects.',
    ],
    bullets: [
      'Lock 1:1 for avatars and 9:16 for stories.',
      'Leave headroom when the platform may overlay UI.',
      'Export at the largest size the target supports.',
    ],
  },
  '/image-generator': {
    heading: 'Generate images from a text prompt',
    paragraphs: [
      'The AI image generator creates pictures from a written description. Describe the subject, style, lighting and composition, choose an aspect ratio and generate. Results are best when the prompt is specific rather than a single word.',
      'Use it for mood boards, blog illustrations, social posts and concept art. Check the licence terms before commercial use and avoid prompts that imitate a living artist or produce misleading depictions of real people.',
    ],
    bullets: [
      'Mention medium, lighting and camera angle for control.',
      'Iterate on one detail at a time instead of rewriting everything.',
      'Review hands, text and symmetry before publishing.',
    ],
  },
  '/image-info': {
    heading: 'Read image dimensions, format and metadata',
    paragraphs: [
      'Image Info shows the pixel dimensions, file size, MIME type, colour space and metadata of an uploaded picture. It answers questions like “is this actually 3000 px wide?” or “why is this PNG so large?” without opening an editor.',
      'The file is inspected in your browser. Use the result to decide whether an image needs resizing, format conversion or metadata removal before it goes on a website.',
    ],
    bullets: [
      'Check dimensions before uploading to print or marketplace portals.',
      'A large file size with small dimensions often means metadata or noise.',
      'Compare formats to pick the smallest acceptable one.',
      'GPS, owner and serial-number fields deserve the first review before publishing.',
    ],
  },
  '/image-metadata': {
    heading: 'View all metadata stored in an image',
    paragraphs: [
      'This viewer lists EXIF, IPTC and XMP fields in a readable table: camera, lens, exposure, dates, software, copyright and GPS. It is a quick way to see what a photo reveals before you publish it.',
      'Metadata is read locally. Export the table when you need a record for an archive, or open the EXIF editor to change individual values.',
    ],
    bullets: [
      'GPS and serial numbers are the most sensitive fields.',
      'Editing software often rewrites the Software tag.',
      'Screenshots usually contain very little metadata.',
    ],
  },
  '/image-privacy': {
    heading: 'Check an image for privacy leaks',
    paragraphs: [
      'Photos can carry GPS position, device serial numbers, owner names and editing history. This page explains the risks and points to the tools that inspect or remove each kind of metadata.',
      'Run a photo through the metadata viewer before sharing it publicly, then strip location and personal fields. It takes less than a minute and prevents accidental disclosure of where you live or work.',
    ],
    bullets: [
      'Phones often embed precise GPS by default.',
      'Screenshots can leak account names and file paths.',
      'Removing metadata does not alter the visible pixels.',
    ],
  },
  '/image-resizer': {
    heading: 'Resize images to exact pixel dimensions',
    paragraphs: [
      'Set a width, height or percentage and resize an image without distortion. The tool keeps the aspect ratio locked unless you deliberately unlock it, and shows the resulting dimensions before export.',
      'Resizing is the first step before compression when a photo is far larger than the place it will be displayed. Smaller dimensions reduce file size more reliably than aggressive quality reduction.',
    ],
    bullets: [
      'Never upscale a small image for print; it will look soft.',
      'Resize to roughly twice the CSS display size for retina screens.',
      'Resize first, then compress to the final target.',
    ],
  },
  '/image-to-base64': {
    heading: 'Convert an image to a Base64 data URI',
    paragraphs: [
      'This tool encodes an image as Base64 and produces a data URI you can paste into HTML, CSS or JSON. It is convenient for tiny icons, email templates and offline single-file demos where an extra request is undesirable.',
      'Encoding increases the payload by roughly a third, so use it only for small assets. The conversion runs locally and never uploads your file.',
    ],
    bullets: [
      'Keep data URIs under a few kilobytes.',
      'Prefer normal image files for photos and large graphics.',
      'Use Base64 to Image to reverse the process.',
    ],
  },
  '/increase-image-size': {
    heading: 'Increase an image file size to a KB or MB target',
    paragraphs: [
      'This tool raises the file size of an image; it does not change its pixel dimensions. The picture is re-encoded at maximum quality and then padded until it reaches the KB or MB target you set — the fix for a portal that rejects a photo as “too small”.',
      'Many visa, exam, insurance and job forms define a minimum size as well as a maximum, for example 20–50 KB. A photo exported at 8 KB fails the lower bound even though it opens fine. Raising the file size satisfies that check while the image keeps its original width, height and visible content.',
      'If the goal is a larger-looking picture rather than a bigger file, resize the dimensions with the image resizer instead. Padding adds bytes, not detail.',
    ],
    bullets: [
      'Your target is treated as a minimum: the output never falls below the KB or MB you enter.',
      'Pixel dimensions stay identical — use the image resizer to enlarge the picture itself.',
      'A few strict validators inspect the image structure; if an upload is still refused, re-encode the file as JPG.',
    ],
    faq: [
      {
        q: 'How do I increase the size of an image in KB?',
        a: 'Upload the photo, set the target size in KB or MB and run the tool. It re-encodes at high quality, pads the file until it meets the minimum and gives you a new file to download. The pixel dimensions stay exactly the same.',
      },
      {
        q: 'Does increasing the file size improve image quality?',
        a: 'No. Padding adds bytes without adding detail, so the picture looks the same. If you need a sharper or larger image, resize it upward from the highest-resolution original: upscaling cannot recover detail that was never captured.',
      },
      {
        q: 'Why does a portal say my photo is too small?',
        a: 'Many government, exam and insurance forms set a minimum as well as a maximum file size, such as 20–50 KB. A photo saved at 8 KB fails the lower bound even though it previews correctly. Raise it to the stated minimum before uploading.',
      },
      {
        q: 'What is the difference between file size and image dimensions?',
        a: 'File size is measured in KB or MB and describes how many bytes the file occupies; dimensions are the pixel width and height. Compression lowers file size, resizing changes dimensions. This page changes file size only.',
      },
    ],
  },
  '/merge-images': {
    heading: 'Merge images into one picture',
    paragraphs: [
      'This tool joins two or more images edge to edge into a single file. Stack screenshots vertically, place photos side by side or arrange everything in a grid, then set the spacing, outer margin, background colour and alignment to the exact pixel you need.',
      'Merging is different from a collage and different from a PDF merge. A collage arranges images in a decorative template with overlaps and captions; a PDF merge produces a multi-page document. This page produces one continuous raster image, which is what long screenshots, chat histories, receipts and comparison charts actually require.',
      'For screenshots, use the vertical layout with the “keep original pixels” strategy. Every image is drawn at its native resolution with no resampling, so text and UI edges stay sharp. The tool shows the exact output dimensions and the real encoded file size, and if the result is too heavy you can send it straight to the image compressor with a target in kilobytes.',
      'All rendering happens in your browser through the Canvas API. Files are never uploaded, there is no account and the output carries no watermark. HEIC and HEIF photos need to be converted to JPG first, and very large canvases are scaled down automatically within browser limits.',
    ],
    bullets: [
      'Vertical, side-by-side and grid layouts with 2–4 columns.',
      'Four sizing strategies: shrink, enlarge, crop to a common edge, or keep original pixels.',
      'PNG for lossless screenshots, JPG or WebP when file size matters more.',
      'Up to 20 images, 50 MP per image and 200 MP in total.',
    ],
  },
  '/json-compare': {
    heading: 'Compare two JSON documents',
    paragraphs: [
      'Paste two JSON payloads and see exactly which keys were added, removed or changed. The diff highlights values at field level instead of showing two long text blocks, which makes API response changes much easier to review.',
      'It is useful for debugging webhooks, checking configuration drift and reviewing changes before deploying. Both documents are processed in your browser.',
    ],
    bullets: [
      'Format both sides first for a readable diff.',
      'Nested objects are compared key by key.',
      'Use it to confirm that a migration changed only what you expected.',
    ],
  },
  '/json-csv-convert': {
    heading: 'Convert JSON to CSV and CSV to JSON',
    paragraphs: [
      'Convert JSON to CSV or CSV to JSON in one page. Turn a JSON array into a CSV spreadsheet, or import CSV rows as JSON objects, then copy or download the result. This is a common step when moving data between an API and Excel or Google Sheets.',
      'Conversion is local, so customer data does not leave your machine. Check that column names and types survive the round trip before importing into production.',
    ],
    bullets: [
      'CSV is flat; nested objects need flattening or stringification.',
      'Quote fields that contain commas or line breaks.',
      'Keep a JSON copy if you need to preserve types.',
    ],
  },
  '/json-formatter': {
    heading: 'Format, validate and minify JSON',
    paragraphs: [
      'Paste JSON and the formatter indents it into a readable tree, highlights syntax errors with a line number and lets you minify it again for production. You can copy the result or download it as a file.',
      'It is the quickest way to inspect an API response, clean up a config file or check that a payload is valid before sending it. The JSON is parsed in your browser and never uploaded.',
    ],
    bullets: [
      'Validation stops at the first syntax error and reports its position.',
      'Minify after editing to remove insignificant whitespace.',
      'Large payloads may be limited by available browser memory.',
    ],
  },
  '/remove-exif': {
    heading: 'Remove EXIF data from photos',
    paragraphs: [
      'Strip EXIF metadata from JPG and PNG images without changing how they look. Camera model, capture time, software history and GPS coordinates are removed, leaving a clean file that is safe to publish.',
      'This is a one-click privacy step for photos taken on a phone. If you only need to hide the location, the GPS remover is a narrower option.',
    ],
    bullets: [
      'Keep the original for your own dated archive.',
      'Removing metadata does not reduce the visible quality.',
      'Some platforms strip metadata automatically; many do not.',
      'The cleanup also drops IPTC, XMP and comment fields, not just EXIF.',
    ],
  },
  '/rgb-hex-converter': {
    heading: 'Convert between RGB and HEX color codes',
    paragraphs: [
      'RGB and HEX are two ways of writing the same color. RGB uses three decimal channels from 0 to 255, while HEX writes each channel as a two-digit hexadecimal pair in #RRGGBB form. This converter keeps both sides in sync as you type, so you can paste a hex code from a design file and read its RGB values, or dial in RGB sliders and copy the resulting CSS hex color.',
      'It also shows the HSL equivalent, a CSS `color` declaration and the WCAG contrast ratio against white and dark text. Every calculation happens locally in your browser; no colors or inputs are uploaded.',
    ],
    bullets: [
      'Accepts 3-digit shorthand HEX (#F7A) as well as full 6-digit HEX (#FF77AA), with or without the # prefix.',
      'RGB channel values are clamped to the valid 0-255 range.',
      'Use the live preview and native color picker to explore nearby shades.',
      'Check contrast ratios before using a color for body text or buttons.',
    ],
    faq: [
      {
        q: 'How do I convert RGB to HEX?',
        a: 'Convert each RGB channel (0-255) to a two-digit hexadecimal number and join them in RRGGBB order. For example, rgb(59, 130, 246) becomes 3B, 82, F6, so the HEX code is #3B82F6. Type the three numbers into this tool and the HEX value updates instantly.',
      },
      {
        q: 'How do I convert HEX to RGB?',
        a: 'Split the 6-digit HEX code into three pairs (RR, GG, BB) and read each pair as base 16. For example, #FF7A45 becomes FF=255, 7A=122, 45=69, so the RGB value is rgb(255, 122, 69). Shorthand 3-digit HEX like #F7A is expanded to #FF77AA first.',
      },
      {
        q: 'What does a 3-digit HEX code mean?',
        a: 'Each digit is repeated to form a 6-digit code: #ABC is shorthand for #AABBCC. The shorthand works only when all three channels have identical pairs; it is common in CSS because it is shorter to write.',
      },
      {
        q: 'Is the RGB / HEX converter free and private?',
        a: 'Yes. It is free, needs no account and runs entirely in your browser. Color codes are never sent to a server or stored anywhere.',
      },
    ],
  },
  '/send-script-to-remote-user': {
    heading: 'Share a note or snippet with another person',
    paragraphs: [
      'Create a note, choose an expiry time and share a link instead of pasting a long block into chat. The recipient can read it in the browser, and the note disappears automatically when it expires.',
      'It is designed for short-lived handoffs such as a command, a configuration fragment or a draft message. Do not use it for passwords, keys or other long-term secrets.',
    ],
    bullets: [
      'Set the shortest expiry that still works for the recipient.',
      'Anyone with the link can read the note, so share it privately.',
      'Assume the content is public and avoid confidential data.',
    ],
  },
  '/svg-converter': {
    heading: 'Convert SVG files to PNG or JPG',
    paragraphs: [
      'Rasterise an SVG logo or illustration to PNG or JPG at the size you need. Vector source stays crisp, while a raster export is accepted by platforms that do not support SVG uploads.',
      'Choose a background colour when exporting to JPG, because JPG cannot store transparency. The conversion happens in your browser and the original SVG is not modified.',
    ],
    bullets: [
      'Export at 2× the display size for sharp retina images.',
      'Use PNG when transparent areas are needed.',
      'Keep the SVG as the editable master file.',
    ],
  },
  '/spin-the-wheel': {
    heading: 'Spin the wheel — a free random name picker and giveaway tool',
    paragraphs: [
      'A spin-the-wheel tool picks one option at random from a list you provide, for tasks like classroom roll call, prize giveaways, live-stream draws and everyday team decisions. OnliTool runs entirely in your browser: it is free, needs no sign-up, keeps entries in your browser and places no limit on the number of entries.',
      'The winner is chosen before the animation using the browser Web Crypto API (cryptographic randomness), and every option can carry a weight that changes its probability. Each spin shows an audit note with the random source and a hash of the entry list, so the outcome can be checked afterwards. Your list is stored only in this browser and is never uploaded to a server.',
      'Use the no-repeats mode to remove a winner from the wheel so the same name cannot be drawn twice, or keep all entries for repeated draws. Fullscreen, sound and confetti make the wheel suitable for classroom screens and live streams, and a share link carries the list inside the URL. Common uses include random roll call, social-media giveaway draws, yes-or-no decisions and splitting a name list into teams.',
    ],
    bullets: [
      'Random name picker with no entry limit and no sign-up.',
      'No-repeats elimination mode and per-option weighted probability.',
      'Winner decided by Web Crypto with a per-spin audit note.',
      'Local-only storage; shared links encode the list in the URL.',
      'Fullscreen, sound and confetti for classroom and live use.',
      'Giveaway picker for Instagram, TikTok, YouTube and other social platforms.',
      'Yes-or-no wheel for decisions and tarot-style prompts; random team splitting from a name list.',
    ],
  },
  '/yes-or-no-wheel': {
    heading: 'Yes or No Wheel — free random yes/no picker',
    paragraphs: [
      'A yes-or-no wheel is a two-sided spinner that answers binary questions with a random Yes or No. Use it for quick decisions, tarot-style prompts or classroom voting. OnliTool is free, runs in your browser, needs no sign-up, uses cryptographic randomness and shows an audit note for every spin.',
      'Replace the default entries with Yes and No, optionally add a third Maybe slice, then type your question above the wheel and spin once. The result is selected with the browser Web Crypto API before the animation plays, so the spinning is display only. Every spin records a random value, a timestamp and a hash of the option list, which you can copy as evidence that the answer was not chosen manually.',
      'This page is useful for anyone comparing a simple yes/no spinner with a full random decision wheel. It is free, has no entry limit, and your entries stay in local storage rather than being uploaded to a server.',
    ],
    bullets: [
      'Two slices by default; add an optional Maybe entry for undecided outcomes.',
      'Result picked cryptographically before the animation, with a copyable audit note.',
      'Tarot-style questions supported: focus on one clear yes/no question and spin once.',
      'Free, no sign-up, no entry limit; entries never leave the browser.',
      'Fullscreen, sound and confetti for classroom screens and live streams.',
    ],
  },
  '/raffle-wheel': {
    heading: 'Raffle Wheel — free random prize draw',
    paragraphs: [
      'A raffle wheel randomly picks a winner from a list of names or ticket numbers, making prize draws transparent for classrooms, offices and live events. OnliTool is free, runs entirely in your browser, needs no sign-up, and shows an audit note with every result so nobody can claim the draw was rigged.',
      'Paste entrants into the bulk list box, choose Elimination mode so each winner is removed and cannot win twice, then enable fullscreen, sound and confetti for the live reveal. The winner is selected with the browser Web Crypto API before the animation, and every draw records a random value, a timestamp and a hash of the entry list.',
      'There is no fixed limit on the number of entries, and the list is never uploaded. Use the share link to give co-hosts the same wheel, and copy the audit note after each prize as a verifiable record.',
    ],
    bullets: [
      'Paste names or ticket numbers separated by newlines, commas or semicolons.',
      'Elimination mode prevents the same entrant winning twice.',
      'Cryptographic random draw with a per-draw audit note and entry hash.',
      'Fullscreen, sound and confetti for projectors, OBS and live streams.',
      'Free, no sign-up, no entry limit; lists stay in local storage.',
    ],
  },
  '/random-name-picker-no-repeats': {
    heading: 'Random Name Picker No Repeats — draw each name once',
    paragraphs: [
      'A random name picker with no repeats removes each drawn name from the wheel so the same person cannot be picked twice. It is the right tool for classroom roll call, giveaways where each entrant wins once, and fair team draws. OnliTool is free, browser-based, needs no sign-up and shows an audit note for every draw.',
      'Paste your names, choose Elimination mode and spin: each winner is removed from the remaining entries. Reset Spin restores the full list for a new round. The next name is selected with the browser Web Crypto API before the animation, and an audit note records the random value plus a hash of the remaining list so the sequence can be reviewed later.',
      'Weights are still available when repeats are disabled, which is useful when some participants legitimately hold more than one entry. A pasted spreadsheet column is accepted directly, and nothing is uploaded to a server.',
    ],
    bullets: [
      'Elimination mode removes each name after it is drawn — no duplicate picks.',
      'Paste an entire class or entrant list from a spreadsheet or text file.',
      'Reset Spin restores the full list for a new round or school day.',
      'Cryptographic selection with a per-draw audit note you can copy.',
      'Weights supported for bonus entries while repeats stay disabled.',
      'Free, no sign-up, no entry limit; all data stays in the browser.',
    ],
  },
  '/random-giveaway-picker': {
    heading: 'Random Giveaway Picker — free social-media winner picker',
    paragraphs: [
      'A random giveaway picker chooses a winner from comments, entries or a name list for Instagram, TikTok, YouTube and other social platforms. OnliTool is free, runs in your browser, needs no sign-up and uses cryptographic randomness with an audit note, so viewers can trust the draw.',
      'Copy the usernames collected from comments or a form into the bulk box, choose whether repeats are allowed, and spin on stream. The winner is selected with the browser Web Crypto API before the animation plays; an audit note records the random value, a timestamp and a hash of the entry list so your audience can verify the result afterwards.',
      'Weights can represent bonus entries and Elimination mode supports several distinct prizes from one list. No entrant data is uploaded — the list stays in local storage and is only encoded into a link when you press Share.',
    ],
    bullets: [
      'Works with lists copied from Instagram, TikTok, YouTube, Facebook and X.',
      'No-repeats mode prevents the same entrant winning more than once.',
      'Weights let you honour bonus entries when your rules allow them.',
      'Fullscreen, sound and confetti make the winner reveal stream-ready.',
      'Free, no sign-up, no entry limit; nothing is uploaded.',
      'Share link carries the entry list so co-hosts can repeat the draw.',
    ],
  },
  '/alternatives/wheel-of-names': {
    heading: 'Wheel of Names alternative — a free, local-first picker',
    paragraphs: [
      'Wheel of Names (wheelofnames.com) is a popular browser spinner for classroom names and giveaways. OnliTool is a free alternative that runs locally, needs no account, places no limit on entries and publishes an audit note with cryptographic randomness for every result.',
      'This comparison covers what both tools do: browser-based processing, free core use and no sign-up, alongside differences such as 65 languages, image and Google Sheets import, multiple saved wheels and a large sound library on Wheel of Names, versus local-only processing, a per-spin audit note with an entry hash and local-only storage on OnliTool. OnliTool is not affiliated with Wheel of Names.',
      'Choose based on what matters: mature templates and import options, or verifiable randomness and a local-only draw screen. Feature details reflect public information from November 2026 and should be confirmed on each product page.',
    ],
    bullets: [
      'Both tools are free and browser-based; neither requires an account for core use.',
      'OnliTool stores entry lists locally rather than in a cloud account.',
      'Every OnliTool spin prints a random value, timestamp and hash of the entry list.',
      'Wheel of Names advertises 65 languages, image/Sheets import and 150+ sounds.',
      'OnliTool also exposes coin flip, random number and shuffle next to the wheel.',
    ],
  },
  '/token-generator': {
    heading: 'Generate random tokens and passwords',
    paragraphs: [
      'Create cryptographically random strings for API keys, session tokens, invite codes and test data. Choose the length and character set, then copy the result. Generation uses the browser crypto API and nothing is sent to a server.',
      'Longer tokens are exponentially harder to guess. For production secrets, generate at least 32 bytes and store them in a secret manager rather than in source code.',
    ],
    bullets: [
      'Use letters, digits and symbols for passwords.',
      'Hex is convenient for keys and identifiers.',
      'Rotate tokens regularly and never reuse them across services.',
    ],
  },
  '/video-generator': {
    heading: 'Generate short videos from text or an image',
    paragraphs: [
      'The AI video generator turns a text prompt or a still image into a short clip. Describe the subject, motion, camera move and mood, then choose a duration and aspect ratio. Short, specific prompts usually produce the most coherent results.',
      'Use it for social teasers, concept previews and background loops. Review faces, text and physics before publishing, and check the licence terms for commercial use.',
    ],
    bullets: [
      'Describe motion explicitly, for example “slow dolly forward”.',
      'Keep clips short; longer generations are harder to control.',
      'Generate several variants and pick the best one.',
    ],
  },
  '/prompts': {
    heading: 'A curated prompt library for everyday AI work',
    paragraphs: [
      'The prompt library collects reusable instructions for writing, coding, image generation and analysis. Open a prompt, copy it and replace the placeholders with your own context.',
      'Prompts are community contributions. They are reviewed for obvious problems, but results always depend on the model you use. Do not paste confidential data into a third-party model.',
    ],
    bullets: [
      'Adapt the role, audience and output format to your task.',
      'Ask for a specific structure instead of “make it better”.',
      'Report prompts that are unsafe or misleading.',
    ],
  },
  '/': {
    heading: 'Free browser-based tools that keep your files on your device',
    paragraphs: [
      'OnliTool is a collection of free online utilities for images, fonts, JSON, text, dates and everyday developer tasks. Most tools run entirely in your browser, so files you open are processed locally on your device rather than uploaded to our servers.',
      'Each tool page includes practical guidance, limits and related tools so you can choose the right workflow. If you need exact-size image compression, font subsetting, metadata removal, format conversion, or quick text utilities, you can start from the homepage and jump directly into the tool you need.',
    ],
    bullets: [
      'Local-first processing for most image, font, JSON and text tools.',
      'No account required for core utilities.',
      'Clear tool pages with usage notes, FAQs and related workflows.',
    ],
  },
  '/about': {
    heading: 'About OnliTool',
    paragraphs: [
      'OnliTool is built and maintained by an independent developer focused on practical browser-based utilities. The goal is simple: make common file and text tasks fast, private by default, and easy to understand.',
      'The site publishes tool guides, comparisons and technical notes alongside the tools themselves so visitors can understand what a tool does before using it. Feedback and correction requests are welcome through the contact page.',
    ],
    bullets: [
      'Independent project maintained with a focus on useful, reliable tools.',
      'Most tools process files locally in your browser.',
      'Contact and privacy pages explain how to reach us and how data is handled.',
    ],
  },
  '/contact': {
    heading: 'Contact OnliTool',
    paragraphs: [
      'Use the contact page to report a bug, request a tool, suggest a correction, or ask a question about how a tool works. Including the tool URL, your browser, and a short description of the issue helps us reproduce problems faster.',
      'We read feedback carefully, especially reports about incorrect output, accessibility issues, or unclear instructions. For privacy or legal requests, you can also reach us by email.',
    ],
    bullets: [
      'Bug reports: include URL, browser/device, and steps to reproduce.',
      'Tool requests: describe the input, expected output, and use case.',
      'Privacy requests: use the contact form or the email listed on the privacy page.',
    ],
  },
  '/privacy': {
    heading: 'Privacy and data handling on OnliTool',
    paragraphs: [
      'OnliTool is designed to minimize data collection. Most tools process images, fonts, JSON and text locally in your browser. When a feature requires server processing or third-party services, the relevant page explains it.',
      'The privacy policy describes what information may be collected, how cookies and advertising technologies work, and what choices you have. If you have a privacy question or request, contact us using the details on the policy page.',
    ],
    bullets: [
      'Local-first processing for most tools.',
      'Clear disclosure for cookies, analytics, and advertising.',
      'Contact options for privacy questions and data requests.',
    ],
  },
  '/terms': {
    heading: 'Terms for using OnliTool',
    paragraphs: [
      'The Terms of Service explain the rules for using OnliTool, including acceptable use, intellectual property, disclaimers, and limitations of liability. They are intended to make responsibilities clear for both visitors and the site operator.',
      'By using the site, you agree to use the tools lawfully and to verify important results before relying on them in production, legal, medical, or other high-stakes contexts.',
    ],
    bullets: [
      'Use tools lawfully and responsibly.',
      'Verify important outputs before production or official use.',
      'Review the full terms for disclaimers and liability limits.',
    ],
  },
  '/blog': {
    heading: 'OnliTool blog: practical guides and tool updates',
    paragraphs: [
      'The blog publishes practical guides, comparisons, and updates related to online tools, image optimization, font workflows, metadata privacy, and web development tasks. Articles are written to help you understand when to use a tool and what trade-offs to expect.',
      'We aim for clear, testable advice. When an article includes recommendations, it should explain the context, limitations, and alternatives so you can make an informed choice.',
    ],
    bullets: [
      'How-to guides for common image, font, and data tasks.',
      'Comparisons and workflow explanations.',
      'Updates when tools or best practices change.',
    ],
  },
  '/alternatives': {
    heading: 'Tool comparisons and alternatives',
    paragraphs: [
      'The alternatives section compares OnliTool with other products for specific tasks. These pages focus on concrete differences such as file handling, limits, pricing claims, export formats, and privacy trade-offs, rather than generic star ratings.',
      'Each comparison is dated and based on publicly available information and hands-on checks where possible. If a product changes, we aim to update the page so readers are not relying on stale claims.',
    ],
    bullets: [
      'Task-focused comparisons, not fake aggregate scores.',
      'Dated pages with clear scope and limitations.',
      'Links to the relevant OnliTool tools for hands-on testing.',
    ],
  },
  '/alternatives/toolmole': {
    heading: 'ToolMole alternative: compare file handling and task fit',
    paragraphs: [
      'This comparison looks at ToolMole and OnliTool for common browser-tool tasks such as image compression, metadata removal, and font workflows. The right choice depends on the specific task, file handling model, limits, and the output quality you need.',
      'OnliTool emphasizes local-first processing for many tools and provides task-specific pages with clear limits and guidance. Before choosing any online tool for sensitive files, verify where processing happens and test with a sample file.',
    ],
    bullets: [
      'Compare by task: compression, metadata, fonts, or conversion.',
      'Check where files are processed and what limits apply.',
      'Test with a sample file before using sensitive documents.',
    ],
  },
  '/text-dedup': {
    heading: 'Remove duplicate lines or items from text',
    paragraphs: [
      'The text deduplication tool removes repeated lines or delimited items while preserving the first occurrence. It is useful for cleaning email lists, tags, keywords, log values, CSV fragments, and copied data from spreadsheets or documents.',
      'Processing runs locally in your browser. You can choose delimiters, ignore case, and remove empty lines depending on how your data is formatted. Always review the result before using it in production data.',
    ],
    bullets: [
      'Deduplicate by line, comma, whitespace, semicolon, or common symbols.',
      'Optional case-insensitive matching and empty-line removal.',
      'Local browser processing for quick text cleanup.',
    ],
  },
  '/kids-piano': {
    heading: 'Play a free kids piano with eight colorful keys, nursery rhymes and custom scores',
    paragraphs: [
      'This page turns the browser into a rainbow toy piano for young children. Eight large keys play do, re, mi, fa, sol, la, si and high do (C4 to C5), each with its own bright colour and a big number so a child can match a key by number or colour without reading music. Four sounds are built in — warm piano, sparkling crystal, music box and wooden marimba — and on a PC keyboard the number keys 1–8 play the same eight keys from left to right.',
      'Six familiar tunes are built in: Twinkle, Twinkle, Little Star; Lightly Row; Mary Had a Little Lamb; London Bridge; Row, Row, Row Your Boat; and We Wish You a Merry Christmas. Every score uses numbered notation only (1–7 plus high 1), shown as a simple paper strip under the keys. Choose Listen to hear the tune at a relaxed pace with each key lighting up in time, or Follow me to have the next key glow and wait until the child taps it.',
      'You can also write your own tune: select Custom score to open the built-in editor, tap the note pad or type numbered notation (1–7, high do as 1\' or 8, _ for half beats and - for extra beats), preview the score and save it. Custom scores appear alongside the built-in songs and work with Listen, Follow me and Free play. Up to 20 scores are kept only in this browser’s local storage, so they survive a refresh but stay on this device.',
      'A built-in practice passport adds a gentle habit loop without pressure: a daily mission suggests one song and starts Follow me in one tap; finishing a song lights up the day’s practice dot, marks the tune as learned and reveals a random new sticker from a 16-sticker album (never a duplicate). Once the album is complete, every finished song earns a bonus star. Streaks, stickers and learned songs are stored only in this browser’s local storage — there are no notifications, accounts or uploads — and can be reset from the Passport panel.',
      'There is no timer, score, penalty, sign-up or microphone. Tapping a different key in Follow me mode simply plays that note and leaves the glowing key waiting, so a child can explore freely. All four sounds are synthesized in the browser with the Web Audio API, so nothing is uploaded or recorded and the piano works on phones, tablets and desktops. On desktop, each key shows its PC keyboard shortcut (1–8), and A–K also work.',
    ],
    bullets: [
      'Eight colour-coded keys from do to high do, with big numerals and solfege labels.',
      'Four selectable sounds — piano, crystal, music box and marimba — with a one-tap preview.',
      'Six preset children’s songs in number notation, with Listen and Follow me modes.',
      'Custom score editor: write numbered notation, preview, edit or delete, and save up to 20 scores in browser local storage.',
      'Daily mission, practice streak, 16-sticker album and learned-song progress, all stored locally with a one-tap Follow me start and a reset control.',
      'Multi-touch friendly on phones and tablets, with visible desktop keycaps and keyboard mapping (1–8 or A–K).',
      'Sounds, custom scores and practice progress stay local in the browser; no microphone, upload, account or tracking of played notes.',
    ],
    faq: [
      {
        q: 'Can a toddler or young child use this piano without knowing music?',
        a: 'Yes. Each key carries a large number and a bright colour, and every song is written in numbered notation only. A child can match the number or colour on the score to the same key, and Listen mode demonstrates the melody first so they can copy what they hear.',
      },
      {
        q: 'What notes do the eight keys play?',
        a: 'The keys play do, re, mi, fa, sol, la, si and high do, from C4 up to C5. The high do key has a dot above its 1 so children can tell it apart from the first do.',
      },
      {
        q: 'How does Follow me mode work?',
        a: 'Pick a song and press Follow me. The next key glows; tap it and progress moves to the following note. Tapping any other key plays that note and leaves the glowing key waiting, with no timer or penalty. Completing the song shows stars and confetti.',
      },
      {
        q: 'Can I write my own score, and where is it saved?',
        a: 'Yes. Select Custom score to open the editor, build a melody with the note pad or type numbered notation, preview it and save. Custom scores work in Listen, Follow me and Free play like the built-in songs. They are stored only in this browser’s local storage on this device — nothing is uploaded, and clearing browser data or switching devices will not carry them over.',
      },
      {
        q: 'Does the kids piano use the microphone or upload any data?',
        a: 'No. All audio is synthesized in your browser with the Web Audio API. The page does not request microphone access, record audio, upload files or require an account.',
      },
      {
        q: 'Can we change the sound or use a PC keyboard?',
        a: 'Yes. Tap a sound chip to switch between piano, crystal, music box and marimba; each choice plays a short preview. On a desktop or laptop, number keys 1–8 play the eight keys from left to right, and A–K work as an alternate mapping. The chosen sound is remembered on the device.',
      },
      {
        q: 'How do the daily mission, streak and stickers work?',
        a: 'A daily mission suggests one song and starts Follow me in one tap. Finishing any song in Follow me lights up that day’s practice dot, adds the song to your learned list and reveals a random new sticker from a 16-sticker album (never a duplicate); once the album is complete every finished song earns a bonus star. Streaks, stickers and learned songs are stored only in this browser’s local storage — no notifications, accounts or uploads — and you can reset them in the Passport panel at any time.',
      },
    ],
  },
  '/png-to-webp': {
    heading: 'Convert PNG and JPG images to WebP',
    paragraphs: [
      'WebP usually produces smaller files than JPG or PNG at comparable quality, which makes pages load faster. This converter accepts one image or a batch and writes WebP files you can upload directly.',
      'Transparency is supported, so WebP can replace PNG for UI assets as well as photos. Check that your target platform accepts WebP; older email clients often do not.',
    ],
    bullets: [
      'Use quality around 75–85 for photos.',
      'Keep a PNG or SVG master for flat graphics.',
      'Provide a JPG fallback for very old browsers if needed.',
    ],
  },
  '/webp-to-jpg': {
    heading: 'Convert WebP images to JPG',
    paragraphs: [
      'Some editors, marketplaces and email tools still reject WebP. This converter turns WebP files into standard JPG images with a quality setting you control.',
      'Transparency becomes a solid background in JPG, so choose a background colour that matches where the image will appear.',
    ],
    bullets: [
      'JPG is universally supported but does not keep transparency.',
      'Use PNG instead when transparent areas matter.',
      'Convert back to WebP for the final website asset.',
    ],
  },
  '/webp-to-png': {
    heading: 'Convert WebP images to PNG',
    paragraphs: [
      'Convert WebP to PNG when you need lossless output or transparency support in an application that cannot read WebP. PNG files are larger, but they preserve sharp edges and alpha channels.',
      'This is a good choice for logos, icons and screenshots that will be edited further. For photos destined for the web, keep WebP or JPG instead.',
    ],
    bullets: [
      'PNG is best for text, line art and transparency.',
      'Expect a larger file than the WebP original.',
      'Optimise the PNG afterwards if page weight matters.',
    ],
  },
  '/pension-calculator': {
    heading: 'Estimate your retirement date and monthly pension under China’s 2025 rules',
    paragraphs: [
      'This pension calculator implements China’s gradual raising of the statutory retirement age, effective 1 January 2025. From your birth month, sex and post type it works out the legal retirement date, then estimates the basic pension and the personal account pension from your contribution years, average contribution index, pension base and account balance.',
      'Retirement age rises by one month for every four months for men (60 to 63) and women in management or technical roles (55 to 58), and by one month for every two months for women in worker roles (50 to 55). Payout months come from the table in 国发〔2005〕38号, with linear interpolation between whole ages. The minimum contribution period rises from 15 years to 20 years between 2030 and 2039, and the tool warns when your years fall short.',
      'The published 2025 pension bases cover 28 provinces and municipalities. Where a province has no unified figure — Hubei and Sichuan at the time of collection — the calculator does not invent one and asks you to enter the published local value. Everything runs locally in your browser: there is no login, no upload, and no request for an ID number or social security card number.',
    ],
    bullets: [
      'Monthly pension = basic pension + personal account pension.',
      'Basic pension = pension base × (1 + average contribution index) ÷ 2 × contribution years × 1%.',
      'Not included: transitional pension, local subsidies, urban and rural residents’ pension, and civil service pension integration; people who started work before 1996 may see a lower estimate.',
      'Data version 2025-12; account interest rates cover 2020–2025 (latest 1.5%).',
    ],
    faq: [
      {
        q: 'How is the statutory retirement date calculated from 2025?',
        a: 'Men born from January 1965 gain one month of retirement age for every four months of birth date, up to 63. Women in management or technical roles born from January 1970 gain one month every four months, up to 58; women in worker roles born from January 1975 gain one month every two months, up to 55. The calculator turns your birth month into a delay in months and adds it to the original statutory age. Optional flexible retirement can move the date up to three years earlier (never below the original statutory age) or up to three years later by agreement with the employer.',
      },
      {
        q: 'Where do the pension bases and interest rates come from?',
        a: 'Pension bases are the 2025 figures published in annual notices by provincial Departments of Human Resources and Social Security, such as Beijing 12,049, Shanghai 12,434 and Guangdong 9,493 CNY per month. The personal account interest rates are the annual rates announced by the Ministry of Human Resources and Social Security and the Ministry of Finance: 6.04% for 2020, 6.69% for 2021, 6.12% for 2022, 3.97% for 2023, 2.62% for 2024 and 1.5% for 2025.',
      },
      {
        q: 'Why is the estimate lower than my real pension may be?',
        a: 'The tool estimates only the basic pension and the personal account pension. It excludes transitional pension for deemed contribution years before 1996, local subsidies, urban and rural residents’ pension and civil service pension integration. If you leave the account balance blank, it is estimated as base × index × 8% × years without interest. The pension base in your retirement year is also usually higher than the latest published one, and future wage growth is not projected. Treat the result as a conservative estimate; the social insurance agency makes the official determination.',
      },
      {
        q: 'Is my birth month or contribution data uploaded?',
        a: 'No. The calculation runs entirely in your browser. The tool asks only for the inputs needed for the estimate — birth month, sex, post type, contribution province, years, index and optional account details — and never requests your ID number, social security card number, name, phone number or a login.',
      },
    ],
  },
}

for (const target of compressTargets) {
  toolContent[target.path] = compressContent(target.format, target.size, target.verb)
}

export default toolContent

/**
 * FAQ entries for a page, shaped for `useToolSeo({ faqItems })`.
 * Returns an empty array when the page has no GEO copy yet.
 */
export function getToolFaq(path: string): Array<{ q: string; a: string }> {
  return toolContent[path]?.faq ?? []
}
