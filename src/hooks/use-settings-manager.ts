
'use client';

import { useLocalStorageManager } from './use-local-storage-manager';

export const allTimeSlots = [
    "8:00 AM - 9:00 AM",
    "9:00 AM - 10:00 AM",
    "10:00 AM - 11:00 AM",
    "11:00 AM - 12:00 PM",
    "12:00 PM - 1:00 PM",
    "1:00 PM - 2:00 PM",
    "2:00 PM - 3:00 PM",
    "3:00 PM - 4:00 PM",
    "4:00 PM - 5:00 PM",
];

export type AppointmentType = {
    name: string;
    duration: string;
};

type Settings = {
    schedulingLimits: {
        daily: number;
        hourly: number;
    };
    availableTimeSlots: Record<string, boolean>;
    appointmentTypes: AppointmentType[];
};

const initialSettings: Settings = {
    schedulingLimits: {
        daily: 40,
        hourly: 8,
    },
    availableTimeSlots: allTimeSlots.reduce((acc, slot) => ({ ...acc, [slot]: true }), {}),
    appointmentTypes: [
        { name: 'Routine Check-up', duration: '30 mins' },
        { name: 'Ultrasound', duration: '45 mins' },
        { name: 'Consultation', duration: '60 mins' },
        { name: 'Lab Tests', duration: '15 mins' },
        { name: 'Review', duration: '20 mins' },
        { name: 'Immunization', duration: '15 mins' },
        { name: 'Scan', duration: '40 mins' },
        { name: 'Check-up', duration: '30 mins' },
    ]
};

export function useSettingsManager() {
    const { data: settingsData, setData: setSettingsData } = useLocalStorageManager<Settings>('appSettings', [initialSettings]);
    
    // Ensure that if settingsData is empty or settingsData[0] is undefined, we fall back to initialSettings.
    const settings = settingsData?.[0] || initialSettings;

    const setSettings = (newSettings: Settings | ((prev: Settings) => Settings)) => {
        if (typeof newSettings === 'function') {
            setSettingsData(prev => [newSettings(prev?.[0] || initialSettings)]);
        } else {
            setSettingsData([newSettings]);
        }
    };

    return {
        settings,
        setSettings,
    };
}
