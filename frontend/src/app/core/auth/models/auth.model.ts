export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  jwt: string;
  errorMsj?: string;
}

export interface RegisterRequest {
  nombre: string;
  apellido: string;
  email: string;
  password: string;
  phoneNumber: string;
}

export interface RegisterResponse {
  numOfErrors: number;
  msj: string;
}
