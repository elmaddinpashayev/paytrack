import { loadSession } from '../utils/session'

/**
 * Hər request üçün sessiyanı yükləyir və event.context.auth-a yazır.
 * Avtorizasiya qərarları HƏMİŞƏ bu server kontekstinə əsaslanır,
 * client-dən gələn heç bir ID və ya rola etibar edilmir.
 */
export default defineEventHandler(async (event) => {
  event.context.auth = await loadSession(event)
})
