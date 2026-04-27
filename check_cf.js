const { Cashfree } = require('cashfree-pg');
console.log('Cashfree Object Keys:', Object.keys(Cashfree));
if (Cashfree.Environment) {
  console.log('Cashfree.Environment Keys:', Object.keys(Cashfree.Environment));
} else {
  console.log('Cashfree.Environment is UNDEFINED');
}
