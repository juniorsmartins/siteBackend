export const CONTACT_REASONS = [
    "suggestion",
    "correction",
    "advertising",
    "questions",
    "others"
] as const;

export type ContactReason = (typeof CONTACT_REASONS)[number];

export const CONTACT_STATUSES = [
    "pending",
    "read",
    "answered"
] as const;

export type ContactStatus = (typeof CONTACT_STATUSES)[number];

export const CONTACT_RULES = Object.freeze({
    NAME: {
        MIN_LENGTH: 3,
        MAX_LENGTH: 50
    },
    MESSAGE: {
        MIN_LENGTH: 10,
        MAX_LENGTH: 200
    }
});