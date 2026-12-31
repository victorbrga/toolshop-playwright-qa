import { defineConfig } from 'allure';

export default defineConfig({
  name: 'Toolshop: suíte principal',
  output: './allure-report',
  historyPath: './history.jsonl',
  historyLimit: 30,
  plugins: {
    awesome: {
      options: { reportLanguage: 'pt', groupBy: ['parentSuite', 'suite'] },
    },
  },
});
