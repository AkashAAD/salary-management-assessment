import { useId } from 'react'
import { Label } from '@/components/ui/label'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'

/** Labelled dropdown. `options` is a list of { value, label }. */
export function SelectField({ label, options, placeholder, error, ...props }) {
  const id = useId()

  return (
    <div className="grid content-start gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      <NativeSelect id={id} className="w-full" aria-invalid={Boolean(error)} {...props}>
        {placeholder !== undefined && (
          <NativeSelectOption value="">{placeholder}</NativeSelectOption>
        )}
        {options.map((option) => (
          <NativeSelectOption key={option.value} value={option.value}>
            {option.label}
          </NativeSelectOption>
        ))}
      </NativeSelect>
      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  )
}
