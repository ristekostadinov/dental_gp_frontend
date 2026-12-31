export interface Patient{
    id: number;
    firstName: string;
    lastName: string;
    email: string;
    phoneNumber: string | null;
    insurance: boolean;
}

export interface PatientDTO{
    id: number;
    firstName: string;
    lastName: string;
    insurance: boolean;
}

export interface PatientRequest{
    firstName: string;
    lastName: string;
    email: string;
    phoneNumber: string;
    insurance: boolean;
    /** Only used when adding a patient; the backend ignores it on edits. */
    password?: string;
}
