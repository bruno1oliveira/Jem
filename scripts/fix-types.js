const fs = require('fs');
const content = fs.readFileSync('C:\\Users\\Bruno - Informática\\.gemini\\antigravity\\brain\\36db3f4f-8b27-4f86-84c4-433beaa5dd39\\.system_generated\\steps\\428\\output.txt', 'utf8');
const data = JSON.parse(content);
fs.writeFileSync('src/lib/database.types.ts', data.types);
