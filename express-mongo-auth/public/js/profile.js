// Perfil y dashboards: obtiene datos usando token en sessionStorage
(function(){
  function getToken(){ return sessionStorage.getItem('token'); }
  function decode(token){ try{ return JSON.parse(atob(token.split('.')[1])); }catch(e){return null} }

  async function fetchMe(){
    const token = getToken();
    if (!token) return location.href='/signIn';
    try{
      const res = await fetch('/api/users/me',{ headers: { 'Authorization': 'Bearer '+token }});
      if (res.status === 401) { sessionStorage.removeItem('token'); return location.href='/signIn'; }
      if (!res.ok) return alert('Error al obtener perfil');
      return await res.json();
    }catch(e){ sessionStorage.removeItem('token'); location.href='/signIn'; }
  }

  document.addEventListener('DOMContentLoaded', async ()=>{
    const path = location.pathname;
    if (path === '/profile'){
      const me = await fetchMe();
      const cont = document.getElementById('profileContent');
      if (!me) return;
      cont.innerHTML = `
        <p><strong>Email:</strong> ${me.email}</p>
        <p><strong>Nombre:</strong> ${me.name} ${me.lastName}</p>
        <p><strong>Teléfono:</strong> ${me.phoneNumber}</p>
        <p><strong>Fecha de nacimiento:</strong> ${new Date(me.birthdate).toLocaleDateString()}</p>
        <p><strong>Edad:</strong> ${me.age || 'N/A'}</p>
        <p><strong>Dirección:</strong> ${me.address || ''}</p>
      `;
    }

    if (path === '/dashboard'){
      const me = await fetchMe();
      const el = document.getElementById('userData');
      if (!me) return;
      el.innerHTML = `<pre>${JSON.stringify(me, null, 2)}</pre>`;
    }

    if (path === '/admin'){
      const token = getToken();
      if (!token) return location.href='/signIn';
      const p = decode(token) || {};
      if (!p.roles || !p.roles.includes('admin')) return location.href='/403';
      try{
        const res = await fetch('/api/users',{ headers: { 'Authorization': 'Bearer '+token }});
        if (!res.ok) return alert('Error al obtener usuarios');
        const users = await res.json();
        const tbody = document.getElementById('usersTable');
        tbody.innerHTML = users.map(u => `
          <tr>
            <td>${u.email}</td>
            <td>${u.name} ${u.lastName || ''}</td>
            <td>${(u.roles||[]).join(', ')}</td>
            <td>${new Date(u.createdAt).toLocaleString()}</td>
            <td><a href="/profile">Ver</a></td>
          </tr>
        `).join('');
      }catch(e){ console.error(e); alert('Error') }
    }
  });
})();
