export const CUSTOMER_RULES = Object.freeze({
    NAME: {
        MIN_LENGTH: 3,
        MAX_LENGTH: 50
    },
    PASSWORD: {
        MIN_LENGTH: 3,
        MAX_LENGTH: 100
    }
});

export const CUSTOMER_ROLES = Object.freeze({
    ADMIN: "admin",
    EDITOR: "editor",
    JOURNALIST: "journalist",
    USER: "user",
});
