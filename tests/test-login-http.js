(async ()=>{
  try{
    const res = await fetch('http://localhost:3000/api/auth/login', { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({ username:'admin', password:'password' }) });
    console.log('Status:', res.status);
    const body = await res.text();
    console.log('Body:', body);
  }catch(err){ console.error('Fetch failed', err); }
})();