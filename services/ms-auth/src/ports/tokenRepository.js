/**
 * @interface TokenRepository
 * @method create({ usuarioId, tokenHash, expiraEn }) => Token
 * @method findByTokenHash(tokenHash) => Token | null
 * @method markAsUsed(id) => Token
 * @method deleteExpiredByUsuarioId(usuarioId) => void
 * @method deleteByUsuarioId(usuarioId) => void
 */
