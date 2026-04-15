/**
 * Type definitions for VWO test data
 * Migrated from: data.properties key-value structure
 */

export interface VWOValidUser {
    id: string;
    username: string;
    password: string;
    expectedUsername: string;
}

export interface VWOInvalidUser {
    username: string;
    password: string;
    expectedError: string;
}

export interface VWOUsersData {
    validUsers: VWOValidUser[];
    invalidUsers: VWOInvalidUser[];
}
