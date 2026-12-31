import { Role } from './Role';

export interface CurrentUser {
  token: string;
  username: string;
  email: string;
  roles: Role[];
}
