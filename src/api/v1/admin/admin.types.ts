export type Role = 'USER' | 'ADMIN'
export interface AdminSession {
  id: string
  accessHash: string
}
