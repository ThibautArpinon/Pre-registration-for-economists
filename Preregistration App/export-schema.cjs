const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const code = ['schema.js', 'instructions.js'].map(file => fs.readFileSync(path.join(__dirname, 'src', file), 'utf8')).join('\n');
const schema = vm.runInNewContext(code + '\n({format: "preregistration-form", version: 1, template: TEMPLATE, steps: STEPS, creditRoles: CREDIT_ROLES, instructions: INSTRUCTIONS})');
process.stdout.write(JSON.stringify(schema, null, 2) + '\n');
