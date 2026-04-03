import type { Medication, HealthTip, Reminder, HealthCamp, EmergencyContact } from './definitions';

export const healthTips: HealthTip[] = [
    { id: 1, tip: "Drink at least 8 glasses of water a day to stay hydrated.", category: "General Wellness" },
    { id: 2, tip: "Aim for 30 minutes of moderate exercise most days of the week.", category: "Fitness" },
    { id: 3, tip: "Eat a balanced diet rich in fruits, vegetables, and whole grains.", category: "Nutrition" },
    { id: 4, tip: "Get 7-9 hours of quality sleep per night.", category: "Mental Health" },
    { id: 5, tip: "Wash your hands frequently to prevent the spread of germs.", category: "Hygiene" },
];

export const seasonalTips = {
  'Monsoon': 'During monsoon, prevent mosquito breeding by not letting water stagnate. Use mosquito nets and repellents to avoid dengue and malaria.',
  'Summer': 'Stay hydrated and avoid direct sun exposure between 11 AM and 4 PM to prevent heatstroke. Wear light, cotton clothing.',
  'Winter': 'Keep warm and moisturize your skin to prevent dryness. Eat foods rich in Vitamin C to boost immunity against colds and flu.',
  'Harvest': 'When working on the farm, use proper footwear and be cautious with machinery to prevent injuries. Stay hydrated and take regular breaks.'
};

export const reminders: Reminder[] = [
    { id: 1, title: 'Paracetamol', time: '09:00 AM', type: 'Medication' },
    { id: 2, title: 'Doctor Appointment', time: '04:30 PM', type: 'Appointment' },
    { id: 3, title: 'Paracetamol', time: '09:00 PM', type: 'Medication' },
];

export const healthCamps: HealthCamp[] = [
    {
        id: 1,
        name: 'Cervical Cancer-Free Pune – HPV Vaccination Camp',
        organizer: 'Pune Municipal Corporation (PMC) Health Dept.',
        address: 'Aapla Dawakhana, Aundh-Baner Link Road, Pune',
        date: 'April 12, 2026',
        time: '09:00 AM - 1:00 PM',
        services: ['Free HPV Vaccine (Girls 9-13)', 'Cancer Awareness Session', 'Gynecologist Consultation']
    },
    {
        id: 2,
        name: 'National Pulse Polio & Child Immunization Drive',
        organizer: 'Government of Maharashtra & PMC',
        address: 'UPHC Ganeshkhind, Near University of Pune, Pune',
        date: 'April 20, 2026',
        time: '08:00 AM - 5:00 PM',
        services: ['Oral Polio Vaccine', 'Routine Immunization (BCG, DPT, MMR)', 'Growth Monitoring']
    },
    {
        id: 3,
        name: 'Free Eye & Diabetes Screening Camp',
        organizer: 'Rotary Club Pune & Aundh District Hospital',
        address: 'Aundh District Hospital, ITI Road, Aundh, Pune',
        date: 'May 4, 2026',
        time: '10:00 AM - 3:00 PM',
        services: ['HbA1c Blood Sugar Test', 'Retinal Screening', 'Free Spectacles Distribution', 'Diet Counselling']
    },
    {
        id: 4,
        name: 'Ayushman Bharat – Health & Wellness Mela',
        organizer: 'Ministry of Health & Family Welfare',
        address: 'Community Hall, Near PM SHRI KV Ganeshkhind, Pune',
        date: 'May 18, 2026',
        time: '09:00 AM - 4:00 PM',
        services: ['BP & BMI Check', 'TB Screening', 'Ayushman Card Registration', 'Mental Health Counselling']
    }
];

export const emergencyContacts: EmergencyContact[] = [
    { id: 1, name: 'Police Control Room', phone: '100', type: 'Police' },
    { id: 2, name: 'Ambulance Service', phone: '108', type: 'Ambulance' },
    { id: 3, name: 'National Poison Information Centre', phone: '1800-116-117', type: 'Poison Control' },
    { id: 4, name: 'Sassoon General Hospital', phone: '020-26128000', type: 'Hospital' },
    { id: 5, name: 'KEM Hospital, Pune', phone: '020-26126000', type: 'Hospital' },
    { id: 6, name: 'Aundh District Hospital', phone: '020-25881566', type: 'Hospital' },
];
