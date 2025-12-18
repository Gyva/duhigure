const { init, get } = require('../db/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

(async function(){
  try{
    await init();
    const user = await get('SELECT * FROM users WHERE username = ?', ['admin']);
    if (!user){ console.error('No admin user found'); process.exit(2); }
    const ok = bcrypt.compareSync('password', user.password_hash);
    console.log('Password match:', ok);
    if (!ok) return process.exit(3);
    const token = jwt.sign({ id: user.id, username: user.username, role: user.role }, process.env.JWT_SECRET || 'secretkey', { expiresIn: '8h' });
    console.log('Generated token length:', token.length);
    console.log('Sample token:', token.slice(0,40) + '...');
  }catch(err){ console.error('Test failed', err); process.exit(1); }
})();