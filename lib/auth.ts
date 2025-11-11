import jwt from 'jsonwebtoken'
import { serialize } from 'cookie'

const ACCESS_SECRET = process.env.JWT_ACCESS_SECRET || 'dev_access_secret'
const REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'dev_refresh_secret'
const ACCESS_EXPIRES = process.env.JWT_ACCESS_EXPIRES_IN || '1h'
const REFRESH_EXPIRES_DAYS = parseInt(process.env.JWT_REFRESH_EXPIRES_IN_DAYS || '30', 10)

export function signAccess(payload: object) {
  return jwt.sign(payload, ACCESS_SECRET, { expiresIn: ACCESS_EXPIRES })
}

export function signRefresh(payload: object) {
  return jwt.sign(payload, REFRESH_SECRET, { expiresIn: `${REFRESH_EXPIRES_DAYS}d` })
}

export function verifyAccess(token: string) {
  return jwt.verify(token, ACCESS_SECRET)
}

export function verifyRefresh(token: string) {
  return jwt.verify(token, REFRESH_SECRET)
}

export function setRefreshCookie(token: string) {
  const maxAge = REFRESH_EXPIRES_DAYS * 24 * 60 * 60
  return serialize('refreshToken', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge,
  })
}

export function clearRefreshCookie() {
  return serialize('refreshToken', '', { httpOnly: true, path: '/', maxAge: 0 })
}
