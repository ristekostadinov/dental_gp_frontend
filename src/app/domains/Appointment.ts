export interface Appointment{
    id: number;
    /** An instant with an offset. Show it with the helpers in clinic-time.ts. */
    fromDateTime: string;
    toDateTime: string;
    status: 'AVAILABLE' | 'BOOKED' | 'CANCELLED';
    /** Patients book consultations themselves; the clinic books treatments. */
    type: 'CONSULTATION' | 'TREATMENT';
    clinicId: number | null;
    clinicName: string | null;
    dentalServiceName: string | null;
    patientId: number | null;
    patientName: string | null;
    patientEmail: string | null;
}

export interface AppointmentRequest{
    fromDateTime: string;
    toDateTime: string;
    patientEmail: string;
    resourceId: number;
    dentalServiceId: number;
}
