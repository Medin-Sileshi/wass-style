const { createHash } = require('crypto');
const hash = createHash('sha256').update('password123').digest('hex');
console.log(hash);
