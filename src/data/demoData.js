// Demo başlangıç verisi — bugüne göre dinamik üretilir.
import { todayKey, shiftDayKey } from '../utils/helpers'

// Hazır program şablonları (program ekleme modalında kullanılır)
export const PROGRAM_TEMPLATES = {
  'Göğüs ve Triceps': [
    { name: 'Smith Machine Incline Bench Press', sets: '4x6-10', base: 40, step: 2.5, rest: '90-120s', tactic: 'Sehpa 30-45°' },
    { name: 'Dumbbell Bench Press', sets: '4x8-12', base: 22, step: 2, rest: '75-90s', tactic: 'Tam ROM, kontrollü iniş' },
    { name: 'Cable Crossover', sets: '3x12-15', base: 12, step: 1, rest: '60s', tactic: 'Tepede sıkıştır ve bekle' },
    { name: 'Triceps Pushdown', sets: '4x10-12', base: 25, step: 1.5, rest: '60s', tactic: 'Dirsek sabit tut' },
    { name: 'Overhead Rope Extension', sets: '3x12-15', base: 18, step: 1, rest: '60s', tactic: 'Tam gerilme' },
  ],
  'Sırt ve Biceps': [
    { name: 'Lat Pulldown', sets: '4x8-12', base: 45, step: 2.5, rest: '90s', tactic: 'Göğse doğru çek' },
    { name: 'Barbell Row', sets: '4x8-10', base: 50, step: 2.5, rest: '90-120s', tactic: 'Bel nötr, sırt düz' },
    { name: 'Seated Cable Row', sets: '3x10-12', base: 50, step: 2, rest: '75s', tactic: 'Skapulayı sık' },
    { name: 'Barbell Curl', sets: '4x8-12', base: 25, step: 1.25, rest: '60s', tactic: 'Salınım yok' },
    { name: 'Hammer Curl', sets: '3x12', base: 14, step: 1, rest: '60s', tactic: 'Nötr kavrama' },
  ],
  'Bacak': [
    { name: 'Barbell Squat', sets: '4x6-10', base: 60, step: 5, rest: '120-180s', tactic: 'Derin çök, sırt dik' },
    { name: 'Leg Press', sets: '4x10-12', base: 120, step: 10, rest: '120s', tactic: 'Diz içe kaçmasın' },
    { name: 'Leg Extension', sets: '3x12-15', base: 40, step: 2.5, rest: '60s', tactic: 'Tepede sık' },
    { name: 'Romanian Deadlift', sets: '3x10-12', base: 50, step: 2.5, rest: '90s', tactic: 'Kalça menteşesi' },
    { name: 'Calf Raise', sets: '4x15-20', base: 60, step: 5, rest: '45s', tactic: 'Tam gerilme-kasılma' },
  ],
  'Omuz ve Karın': [
    { name: 'Overhead Press', sets: '4x6-10', base: 35, step: 2.5, rest: '90-120s', tactic: 'Kor sıkı' },
    { name: 'Lateral Raise', sets: '4x12-15', base: 8, step: 0.5, rest: '60s', tactic: 'Dirsek önde' },
    { name: 'Rear Delt Fly', sets: '3x15', base: 10, step: 0.5, rest: '60s', tactic: 'Yavaş tempo' },
    { name: 'Cable Crunch', sets: '4x15-20', base: 30, step: 2, rest: '60s', tactic: 'Karnı yuvarla' },
    { name: 'Hanging Leg Raise', sets: '3x12-15', base: 0, step: 0, rest: '60s', tactic: 'Salınımsız' },
  ],
}

export const PROGRAM_NAMES = Object.keys(PROGRAM_TEMPLATES)

// Son ~18 günü kapsayan antrenman takvimi (offset = bugünden kaç gün önce)
const SCHEDULE = [
  { offset: 0, program: 'Göğüs ve Triceps', completed: true },
  { offset: 1, program: 'Sırt ve Biceps', completed: true },
  { offset: 2, program: 'Bacak', completed: true },
  { offset: 3, program: 'Göğüs ve Triceps', completed: true },
  { offset: 4, program: 'Sırt ve Biceps', completed: true },
  { offset: 6, program: 'Bacak', completed: true },
  { offset: 7, program: 'Göğüs ve Triceps', completed: true },
  { offset: 8, program: 'Sırt ve Biceps', completed: true },
  { offset: 9, program: 'Omuz ve Karın', completed: true },
  { offset: 11, program: 'Göğüs ve Triceps', completed: true },
  { offset: 12, program: 'Sırt ve Biceps', completed: true },
  { offset: 13, program: 'Bacak', completed: true },
  { offset: 14, program: 'Göğüs ve Triceps', completed: true },
  { offset: 15, program: 'Sırt ve Biceps', completed: true },
  { offset: 17, program: 'Omuz ve Karın', completed: true },
]

// Genel olarak yükselen, ara sıra plato yapan ağırlık eğrisi
const WOBBLE = [0, 0.5, 0.25, -0.25, 0.75, 0.5]

export function generateDemoData() {
  const data = {}
  const histories = {} // "program::hareket" -> [{date, weight}]
  let idCounter = 1

  // En eskiden en yeniye doğru işle ki history doğru birikISsin
  const ordered = [...SCHEDULE].sort((a, b) => b.offset - a.offset)

  for (const day of ordered) {
    const key = shiftDayKey(todayKey(), -day.offset)
    const template = PROGRAM_TEMPLATES[day.program]

    const exercises = template.map((ex) => {
      const hkey = day.program + '::' + ex.name
      if (!histories[hkey]) histories[hkey] = []
      const occ = histories[hkey].length
      const wobble = WOBBLE[occ % WOBBLE.length] * ex.step
      let weight = +(ex.base + ex.step * occ + wobble).toFixed(2)
      if (weight < ex.base) weight = ex.base

      histories[hkey].push({ date: key, weight })

      return {
        id: idCounter++,
        name: ex.name,
        sets: ex.sets,
        weight,
        rest: ex.rest,
        tactic: ex.tactic,
        history: histories[hkey].map((h) => ({ ...h })),
      }
    })

    data[key] = {
      program: day.program,
      completed: day.completed,
      exercises,
    }
  }

  return data
}

// Şablondan boş (history'siz) hareket listesi üret — yeni gün eklerken kullanılır
export function instantiateProgram(programName, dateKeyStr) {
  const template = PROGRAM_TEMPLATES[programName]
  if (!template) return []
  let id = Date.now()
  return template.map((ex) => ({
    id: id++,
    name: ex.name,
    sets: ex.sets,
    weight: ex.base,
    rest: ex.rest,
    tactic: ex.tactic,
    history: [{ date: dateKeyStr, weight: ex.base }],
  }))
}
