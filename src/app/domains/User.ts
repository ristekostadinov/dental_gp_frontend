import { Role } from './Role';

export interface User{
    id: number;
    firstName: string;
    lastName: string;
    username: string;
    email: string;
    roles: Role[];
    clinicId: number | null;
}

export interface UserDTO{
    id: number;
    username: string;
    roles: Role[];
}

export interface UserRequest{
    firstName: string;
    lastName: string;
    username: string;
    email: string;
    /** Empty keeps the current password. */
    password: string;
    rolesId: number[];
    /** Required for clinic staff. */
    clinicId: number | null;
}
