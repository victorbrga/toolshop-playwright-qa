import { defineConfig } from 'allure';

export default defineConfig({
  name: 'Toolshop: suíte principal',
  output: './allure-report',
  historyPath: './history.jsonl',
  historyLimit: 30,
  plugins: {
    awesome: {
      options: {
        reportLanguage: 'pt',
        groupBy: ['parentSuite', 'suite'],
        charts: [
          { type: 'currentStatus', title: 'Resultado desta execução' },
          { type: 'statusDynamics', title: 'Resultados por execução' },
          { type: 'durations', title: 'Testes por faixa de duração' },
          { type: 'durationDynamics', title: 'Duração por execução' },
        ],
      },
    },
  },
});
