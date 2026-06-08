// src/environments/environment.ts (development)
// export const environment = {
//   production: false,
//   apiUrl: 'https://localhost:7039/api',
//   baseUrl: 'https://localhost:7039'
// };

// src/environments/environment.prod.ts (production) ← fix this
export const environment = {
  production: true,
  apiUrl: 'https://movies-api-ibbad.azurewebsites.net/api',  // ← your Azure API URL
  baseUrl: 'https://movies-api-ibbad.azurewebsites.net'
};