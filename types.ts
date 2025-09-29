
import { translations } from './constants/translations';

export type Theme = 'light' | 'dark';
export type Language = 'en' | 'es';

export type TranslationKey = keyof typeof translations.en;

export type TFunction = (key: TranslationKey, replacements?: { [key: string]: string | number }) => string;

// Wix Embed Interface
export interface WixEmbedInterface {
    updateHeight: () => void;
    sendFormData: (formData: any, planType: string) => void;
    goToSquare: (planData: any) => void;
}

// Extend Window interface for WixEmbed
declare global {
    interface Window {
        WixEmbed?: WixEmbedInterface;
    }
}

export interface Program {
    name: string;
    type: 'group' | 'private';
    prices?: { [key: string]: number };
    basePrice?: number;
    additionalStudentPrice?: number;
}

export type PricingData = {
    [key: string]: Program;
};

export interface CampPricing {
    [duration: string]: {
        member: number;
        'non-member': number;
    };
}

export interface ServicePricing {
    [service: string]: {
        name: string;
        price: number;
    };
}
