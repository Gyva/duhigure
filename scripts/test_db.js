const { all } = require('../db/db');

async function run(){
  console.log('Families:');
  console.log(JSON.stringify(await all('SELECT * FROM families'), null, 2));
  console.log('Members:');
  console.log(JSON.stringify(await all('SELECT * FROM members'), null, 2));
  console.log('Imihigo:');
  console.log(JSON.stringify(await all('SELECT * FROM imihigo'), null, 2));
}

run().catch(err => { console.error(err); process.exit(1); });
