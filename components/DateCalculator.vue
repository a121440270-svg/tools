<template>
  <section class="tool-page">
    <div class="tool-card">
      <div class="flex flex-wrap gap-2 border-b border-slate-200 pb-3 dark:border-slate-700">
        <button
          v-for="tab in tabs"
          :key="tab.value"
          type="button"
          class="rounded-lg px-3 py-2 text-sm font-medium transition"
          :class="mode === tab.value
            ? 'bg-primary text-white shadow-sm'
            : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'"
          @click="mode = tab.value"
        >
          {{ t(tab.label) }}
        </button>
      </div>

      <!-- Difference between two dates -->
      <div v-if="mode === 'diff'" class="mt-4 space-y-4">
        <div class="grid gap-4 sm:grid-cols-2">
          <label class="block">
            <span class="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200">{{ t('dateCalc.startDate') }}</span>
            <input v-model="startDate" type="date" class="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white">
          </label>
          <label class="block">
            <span class="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200">{{ t('dateCalc.endDate') }}</span>
            <input v-model="endDate" type="date" class="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white">
          </label>
        </div>

        <label class="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
          <input v-model="includeStart" type="checkbox" class="rounded border-slate-300 text-primary focus:ring-primary/20 dark:border-slate-600">
          {{ t('dateCalc.includeStart') }}
        </label>

        <div class="grid gap-3 sm:grid-cols-2">
          <div v-for="stat in diffStats" :key="stat.label" class="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-700 dark:bg-slate-800/60">
            <span class="block text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">{{ stat.label }}</span>
            <strong class="mt-1 block text-2xl font-semibold text-slate-900 dark:text-white">{{ stat.value }}</strong>
          </div>
        </div>
        <p class="text-xs leading-5 text-slate-500 dark:text-slate-400">{{ t('dateCalc.diffHint') }}</p>
      </div>

      <!-- Add or subtract -->
      <div v-else class="mt-4 space-y-4">
        <div class="grid gap-4 sm:grid-cols-2">
          <label class="block">
            <span class="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200">{{ t('dateCalc.baseDate') }}</span>
            <input v-model="baseDate" type="date" class="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white">
          </label>
          <label class="block">
            <span class="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200">{{ t('dateCalc.direction') }}</span>
            <select v-model="direction" class="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white">
              <option value="add">{{ t('dateCalc.add') }}</option>
              <option value="subtract">{{ t('dateCalc.subtract') }}</option>
            </select>
          </label>
        </div>

        <div class="grid gap-4 sm:grid-cols-2">
          <label class="block">
            <span class="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200">{{ t('dateCalc.amount') }}</span>
            <input v-model.number="amount" type="number" min="0" step="1" class="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white">
          </label>
          <label class="block">
            <span class="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200">{{ t('dateCalc.unit') }}</span>
            <select v-model="unit" class="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white">
              <option value="days">{{ t('dateCalc.unitDays') }}</option>
              <option value="weeks">{{ t('dateCalc.unitWeeks') }}</option>
              <option value="months">{{ t('dateCalc.unitMonths') }}</option>
              <option value="years">{{ t('dateCalc.unitYears') }}</option>
            </select>
          </label>
        </div>

        <div class="rounded-xl border border-slate-200 bg-slate-50 px-4 py-4 dark:border-slate-700 dark:bg-slate-800/60">
          <span class="block text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">{{ t('dateCalc.resultDate') }}</span>
          <strong class="mt-1 block text-2xl font-semibold text-slate-900 dark:text-white">{{ shifted.long }}</strong>
          <div class="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-sm text-slate-600 dark:text-slate-300">
            <span>{{ t('dateCalc.weekday') }}: {{ shifted.weekday }}</span>
            <span>{{ t('dateCalc.weekNumber') }}: {{ shifted.weekNumber }}</span>
            <span>{{ t('dateCalc.dayOfYear') }}: {{ shifted.dayOfYear }}</span>
          </div>
        </div>
        <p class="text-xs leading-5 text-slate-500 dark:text-slate-400">{{ t('dateCalc.addHint') }}</p>
      </div>
    </div>
  </section>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'

const { t, locale } = useI18n()

const tabs = [
  { value: 'diff', label: 'dateCalc.tabDiff' },
  { value: 'add', label: 'dateCalc.tabAdd' }
]

const mode = ref('diff')
const includeStart = ref(false)
const direction = ref('add')
const amount = ref(30)
const unit = ref('days')

const iso = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`

// The page is prerendered, so seeding the inputs during setup would bake the
// build date into the HTML and then disagree with the browser during hydration.
// They start empty and are filled with today once mounted.
const startDate = ref('')
const endDate = ref('')
const baseDate = ref('')

onMounted(() => {
  const now = new Date()
  startDate.value = iso(now)
  endDate.value = iso(new Date(now.getFullYear(), now.getMonth() + 1, now.getDate()))
  baseDate.value = iso(now)
})

// All arithmetic runs on UTC midnights derived from the y/m/d parts, so a DST
// change between the two dates cannot add or drop an hour and shift the day.
function parse(value) {
  if (!value) return null
  const [y, m, d] = value.split('-').map(Number)
  if (!y || !m || !d) return null
  return { y, m, d, ms: Date.UTC(y, m - 1, d) }
}

const DAY = 86400000

const formatLong = (date) =>
  new Intl.DateTimeFormat(locale.value, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }).format(date)

const diff = computed(() => {
  const a = parse(startDate.value)
  const b = parse(endDate.value)
  if (!a || !b) return null
  const from = Math.min(a.ms, b.ms)
  const to = Math.max(a.ms, b.ms)
  let days = Math.round((to - from) / DAY)
  if (includeStart.value) days += 1
  let business = 0
  for (let cursor = from; cursor < to; cursor += DAY) {
    const weekday = new Date(cursor).getUTCDay()
    if (weekday !== 0 && weekday !== 6) business += 1
  }
  if (includeStart.value) {
    const weekday = new Date(from).getUTCDay()
    if (weekday !== 0 && weekday !== 6) business += 1
  }
  const later = new Date(to)
  const earlier = new Date(from)
  let months = (later.getUTCFullYear() - earlier.getUTCFullYear()) * 12 + (later.getUTCMonth() - earlier.getUTCMonth())
  if (later.getUTCDate() < earlier.getUTCDate()) months -= 1
  return {
    reversed: a.ms > b.ms,
    days,
    weeks: Math.floor(days / 7),
    weeksRest: days % 7,
    months: Math.max(0, months),
    business,
    calendar: days
  }
})

const diffStats = computed(() => {
  if (!diff.value) return []
  const d = diff.value
  return [
    { label: t('dateCalc.statDays'), value: d.days.toLocaleString(locale.value) },
    { label: t('dateCalc.statWeeks'), value: `${d.weeks} + ${d.weeksRest}` },
    { label: t('dateCalc.statMonths'), value: String(d.months) },
    { label: t('dateCalc.statBusiness'), value: d.business.toLocaleString(locale.value) }
  ]
})

const shifted = computed(() => {
  const base = parse(baseDate.value)
  if (!base) return { long: '—', weekday: '—', weekNumber: '—', dayOfYear: '—' }
  const sign = direction.value === 'subtract' ? -1 : 1
  const count = Number(amount.value) || 0
  const date = new Date(base.ms)
  if (unit.value === 'days') date.setUTCDate(date.getUTCDate() + sign * count)
  else if (unit.value === 'weeks') date.setUTCDate(date.getUTCDate() + sign * count * 7)
  else if (unit.value === 'months') {
    const day = date.getUTCDate()
    date.setUTCDate(1)
    date.setUTCMonth(date.getUTCMonth() + sign * count)
    const lastDay = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0)).getUTCDate()
    date.setUTCDate(Math.min(day, lastDay))
  } else {
    const day = date.getUTCDate()
    const month = date.getUTCMonth()
    date.setUTCDate(1)
    date.setUTCFullYear(date.getUTCFullYear() + sign * count)
    date.setUTCMonth(month)
    const lastDay = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0)).getUTCDate()
    date.setUTCDate(Math.min(day, lastDay))
  }
  const local = new Date(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate())
  const yearStart = Date.UTC(date.getUTCFullYear(), 0, 1)
  const dayOfYear = Math.floor((date.getTime() - yearStart) / DAY) + 1
  return {
    long: formatLong(local),
    weekday: new Intl.DateTimeFormat(locale.value, { weekday: 'long' }).format(local),
    weekNumber: String(isoWeek(date)),
    dayOfYear: String(dayOfYear)
  }
})

// ISO-8601 week number: weeks start Monday and week 1 contains the first Thursday.
function isoWeek(date) {
  const target = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()))
  const dayNumber = (target.getUTCDay() + 6) % 7
  target.setUTCDate(target.getUTCDate() - dayNumber + 3)
  const firstThursday = new Date(Date.UTC(target.getUTCFullYear(), 0, 4))
  const firstDayNumber = (firstThursday.getUTCDay() + 6) % 7
  firstThursday.setUTCDate(firstThursday.getUTCDate() - firstDayNumber + 3)
  return 1 + Math.round((target.getTime() - firstThursday.getTime()) / (7 * DAY))
}
</script>
