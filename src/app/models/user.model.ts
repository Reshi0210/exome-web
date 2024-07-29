import { Role } from "./role.model";

export interface User {
  id: number;   
  email: string;
  name: string;
  password: string;
  roles: Role[];
}
