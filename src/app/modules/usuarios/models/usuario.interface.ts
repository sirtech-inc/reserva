export interface UsuarioRequest {
    name: string;
    email: string;
    password?: string;
}

export interface Usuario {
  id: string
  name: string
  email: string
  password: string
  status: boolean
  createdAt: string
  updatedAt: string
}
