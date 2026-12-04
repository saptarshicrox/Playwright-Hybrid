export const environments = {
  dev: {
    baseUrl: 'https://www.saucedemo.com/',
    userId: 'standard_user',
  },
  qa: {
    baseUrl: 'https://qa.example.com/',
    userId: 'qa-test-user',
  },
  uat: {
    baseUrl: 'https://uat.example.com/',
    userId: 'uat-test-user',
  },
} as const;

export type EnvironmentName = keyof typeof environments;