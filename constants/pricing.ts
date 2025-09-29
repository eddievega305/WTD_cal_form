
import { PricingData, CampPricing, ServicePricing } from '../types';

export const PRICING_DATA: PricingData = {
    "asc": { name: "After-School Care", type: "group", prices: { '1': 120, '2': 200, '3': 260, '4': 300, 'unlimited': 350 }},
    "kenpo": { name: "Kenpo & Traditional Weapons", type: "group", prices: { '1': 85, '2': 130, '3': 155, '4': 200, 'unlimited': 250 }},
    "mma": { name: "MMA / BJJ / Kickboxing", type: "group", prices: { '1': 85, '2': 130, '3': 155, '4': 200, 'unlimited': 250 }},
    "combo": { name: "Kenpo + MMA Combo", type: "group", prices: { '1': 127.50, '2': 195, '3': 232.50, '4': 300, 'unlimited': 375 }},
    "private_kenpo_1": { name: "Private Kenpo (1/week)", type: "private", basePrice: 160, additionalStudentPrice: 120 },
    "private_mma_1": { name: "Private MMA (1/week)", type: "private", basePrice: 160, additionalStudentPrice: 120 },
    "private_kenpo_2": { name: "Private Kenpo (2/week)", type: "private", basePrice: 320, additionalStudentPrice: 240 },
    "private_mma_2": { name: "Private MMA (2/week)", type: "private", basePrice: 320, additionalStudentPrice: 240 }
};

export const CAMP_PRICING: CampPricing = {
    daily: { member: 70, 'non-member': 80 },
    weekly: { member: 175, 'non-member': 200 },
    summer: { member: 1500, 'non-member': 1700 }
};

export const OTHER_SERVICES_PRICING: ServicePricing = {
    private_lesson: { name: "30 Minute Private Lesson", price: 40 },
    seminar: { name: "Special Seminars", price: 100 },
    tournament_prep: { name: "Tournament Prep", price: 50 } 
};
