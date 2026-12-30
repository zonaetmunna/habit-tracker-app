import { router } from 'expo-router';
import { useState } from 'react';

import { emptyHabitForm, formToHabitInput, habitToForm } from '~/lib/habit-form';
import { hasErrors, validateHabitForm, type HabitFormValues } from '~/lib/validation';
import { useHabitStore } from '~/store/habitStore';

// State and save for the create/edit habit sheet. The draft survives a failed save.
export function useHabitForm(habitId?: string) {
  const existing = useHabitStore((s) =>
    habitId ? s.habits.find((h) => h.id === habitId) : undefined
  );
  const [values, setValues] = useState<HabitFormValues>(() =>
    existing ? habitToForm(existing) : emptyHabitForm()
  );
  const [errors, setErrors] = useState<ReturnType<typeof validateHabitForm>>({});
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const set = <K extends keyof HabitFormValues>(key: K, value: HabitFormValues[K]) =>
    setValues((current) => ({ ...current, [key]: value }));

  const save = async () => {
    const found = validateHabitForm(values);
    setErrors(found);
    if (hasErrors(found)) return;
    setSaving(true);
    setSaveError(null);
    try {
      const store = useHabitStore.getState();
      const input = formToHabitInput(values);
      if (existing) await store.updateHabit(existing.id, input);
      else await store.createHabit(input);
      router.back();
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : 'Could not save the habit.');
    } finally {
      setSaving(false);
    }
  };

  return {
    isEdit: !!existing,
    missing: !!habitId && !existing,
    values,
    set,
    errors,
    saving,
    saveError,
    save,
    clearSaveError: () => setSaveError(null),
  };
}
