import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    hookTimeout: 60000, // Aumenta o limite de beforeAll/afterAll para 60 segundos
    testTimeout: 30000, // Opcional: aumenta o tempo limite de cada teste para 30s
  },
});