type Value = string | number
type Values = Value[]

export const glsl = (source: TemplateStringsArray, ...values: Values) => {
  const processed = source.flatMap((s, i) => [s, values[i]]).filter(Boolean)
  return processed.join('')
}
