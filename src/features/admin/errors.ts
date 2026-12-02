export class AdminActionError extends Error {
  readonly errors: string[]

  constructor(errors: string[]) {
    super(errors[0] ?? 'No se pudo completar la operación.')
    this.name = 'AdminActionError'
    this.errors = errors
  }
}

export function adminErrorText(error: unknown) {
  if (error instanceof AdminActionError) return error.errors
  if (error instanceof Error && error.message.trim()) return [error.message]
  return ['No se pudo completar la operación. Revisa la conexión e inténtalo de nuevo.']
}
