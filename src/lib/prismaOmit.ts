// Campos secretos que nenhuma consulta devolve sem `select` explicito (AD-015).
export const SECRET_OMIT = { user: { calendarToken: true } } as const;
