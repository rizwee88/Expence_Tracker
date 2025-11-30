    const balance = document.getElementById('balance');
    const money_plus = document.getElementById('money-plus');
    const money_minus = document.getElementById('money-minus');
    const listEl = document.getElementById('list');
    const addBtn = document.getElementById('addTx');
    const textInput = document.getElementById('text');
    const amountInput = document.getElementById('amount');
    const categoryInput = document.getElementById('category');
    const countEl = document.getElementById('count');
    const netEl = document.getElementById('net');
    const themeToggle = document.getElementById('themeToggle');
    const clearAllBtn = document.getElementById('clearAll');
    const fab = document.getElementById('fab');

    let transactions = JSON.parse(localStorage.getItem('transactions')) || [];
    function uid(){
      if(window.crypto && crypto.randomUUID) return crypto.randomUUID();
      return Date.now().toString(36) + Math.random().toString(36).slice(2,8);
    }
    function nowTime(){
      const d = new Date();
      return d.toLocaleString();
    }
    function sanitize(s){
      const div = document.createElement('div');
      div.textContent = s;
      return div.innerHTML;
    }
    function save(){
      localStorage.setItem('transactions', JSON.stringify(transactions));
    }
    function updateValues(){
      const amounts = transactions.map(t=>t.amount);
      const total = amounts.reduce((a,b)=>a+b,0);
      const income = amounts.filter(x=>x>0).reduce((a,b)=>a+b,0);
      const expense = amounts.filter(x=>x<0).reduce((a,b)=>a+b,0) * -1;

      balance.textContent = `Rs${total.toFixed(2)}`;
      money_plus.textContent = `+Rs${income.toFixed(2)}`;
      money_minus.textContent = `-Rs${expense.toFixed(2)}`;
      countEl.textContent = transactions.length;
      netEl.textContent = `Rs${total.toFixed(2)}`;
    }
    function render(){
      listEl.innerHTML = '';
      transactions.slice().reverse().forEach(tx => {
        const div = document.createElement('div');
        div.className = 'txn';

        const left = document.createElement('div');
        left.className = 'left';

        const avatar = document.createElement('div');
        avatar.className = 'avatar';
        avatar.textContent = tx.category ? tx.category[0].toUpperCase() : 'G';

        const meta = document.createElement('div');
        meta.className = 'meta';
        const title = document.createElement('div');
        title.textContent = tx.text;
        const small = document.createElement('small');
        small.textContent = `${tx.category} • ${tx.time}`;
        meta.appendChild(title);
        meta.appendChild(small);

        left.appendChild(avatar);
        left.appendChild(meta);

        const actions = document.createElement('div');
        actions.className = 'actions';

        const amt = document.createElement('div');
        amt.className = 'amount ' + (tx.amount >=0 ? 'positive' : 'negative');
        amt.textContent = (tx.amount >=0 ? '+Rs' : '-Rs') + Math.abs(tx.amount).toFixed(2);

        const del = document.createElement('button');
        del.className = 'btn-icon';
        del.title = 'Delete';
        del.textContent = '🗑';
        del.onclick = () => { if(confirm('Delete this transaction?')){ remove(tx.id); } };

        actions.appendChild(amt);
        actions.appendChild(del);

        div.appendChild(left);
        div.appendChild(actions);

        listEl.appendChild(div);
      });

      updateValues();
    }

    function addTransaction(){
      const text = textInput.value.trim();
      const amt = parseFloat(amountInput.value);
      const category = categoryInput.value;

      if(!text || isNaN(amt)){
        alert('Please enter valid text and amount.');
        return;
      }

      const tx = { id: uid(), text: sanitize(text), amount: +amt, category, time: nowTime() };
      transactions.push(tx);
      save();
      render();
      textInput.value = '';
      amountInput.value = '';
      categoryInput.selectedIndex = 0;
    }

    function remove(id){
      transactions = transactions.filter(t=>t.id !== id);
      save();
      render();
    }
    clearAllBtn.addEventListener('click', ()=>{
      if(confirm('Clear ALL transactions and reset data?')){
        transactions = [];
        save();
        render();
      }
    });
    addBtn.addEventListener('click', addTransaction);
    amountInput.addEventListener('keypress', (e)=>{ if(e.key === 'Enter') addTransaction(); });
    fab.addEventListener('click', ()=>{ textInput.focus(); window.scrollTo({top:0,behavior:'smooth'}); });
    const savedTheme = localStorage.getItem('theme');
    function applyTheme(theme){
      document.body.classList.remove('light','dark');
      document.body.classList.add(theme);
      themeToggle.textContent = theme === 'light' ? '🌙' : '☀️';
      localStorage.setItem('theme', theme);
    }

    themeToggle.addEventListener('click', ()=>{
      const cur = document.body.classList.contains('light') ? 'light' : 'dark';
      applyTheme(cur === 'light' ? 'dark' : 'light');
    });
    (function init(){
      if(savedTheme) applyTheme(savedTheme); else applyTheme('light');
      render();
    })();
